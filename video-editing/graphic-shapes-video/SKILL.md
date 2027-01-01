---
name: graphic-shapes-video
description: Make professional, story-led motion graphics videos from flat 2D geometric shapes, with a bundled engine, two complete starter films (a 30-second launch film and a 9-second logo intro), generated sound, and overlap and loudness checks. Use whenever someone wants a product launch video, brand film, SaaS promo, explainer opener, intro video, channel intro, logo sting or logo reveal, or asks for motion graphics that look clean, modern and designed, even if they only say "make a video for this website" or "animate our logo". Also use for "graphic shapes style", or flat, geometric, no-3D, non-cartoon animation. Not for editing recorded footage, talking heads, screen recordings or 3D.
---

# Graphic shapes video

Turn a brand into a short film in which a few simple shapes act out a story. Output is a 1920×1080, 60 fps MP4 with music and sound effects.

![A launch film for an invented brand](references/example-launch.jpg)

## What makes this style work

Three actors carry every film. Keep them consistent, because the viewer learns who they are without being told.

| Actor | Shape | Plays |
|---|---|---|
| The crowd | 49 rounded tiles | Whatever the customer has too much of: reports, tabs, tickets, orders |
| The hero | One circle, in a colour nothing else uses | The customer |
| The accent | One piece of the real logo, in its own colour | The product arriving to help |

The tiles are never replaced. They travel from ring to bar chart to mess to calendar, so each scene grows out of the last one. That continuity is the difference between motion graphics and slides with transitions.

## Needs

- Node and the HyperFrames CLI, which renders HTML to video. Use the installed `hyperframes` skill if there is one; otherwise `npx hyperframes` works. Internet access is needed at render time for GSAP, which loads from a CDN.
- Python 3, ffmpeg, and Chrome or Chromium.

## Workflow

Set `SKILL` to this skill's folder.

### 1. Learn the brand

Read the website or brief. Collect:

- the logo as SVG, with text converted to paths
- 4 to 6 brand colours and the font
- the product's own words: the problem it names, its steps, its promise, its tagline, its URL
- who the customer is, and what overwhelms them

Prefer the brand's real lines. When you invent one, keep a list and tell the user, because they will publish it. Do not invent numbers, customers or speed claims.

### 2. Pick the length

| Type | Beats | Length at 130 BPM | Use for |
|---|---|---|---|
| `launch` | 64 | about 30 s | Product launch, homepage film, ad |
| `intro` | 20 | about 9 s | Channel intro, logo sting, video opener |

For another length, start from the nearer one and read `references/story.md`, which explains which scenes can be cut and how to keep the tension.

If the user has not chosen a visual style yet, show two or three still frames before animating. A wrong style found in a still costs minutes; found in a finished film it costs the whole film.

### 3. Create the project

```bash
python3 "$SKILL/scripts/new_project.py" ~/videos/my-brand --type launch
```

It renders as it is, with an invented brand called Northbeam. Change it into the user's film; do not start from an empty file.

| File | Edit it? |
|---|---|
| `story.js` | Yes. Colours, words, scenes, hero moves, end card |
| `cues.json` | Yes. Tempo, length, music sections, sound effects |
| `assets/logo/logo.svg` | Yes. Replace it with the real logo |
| `layouts.js` | Add a layout when the story needs a picture the library lacks |
| `engine.js` | Rarely |
| `index.html`, `data.js` | No. `build.py` writes them |

### 4. Make it theirs

1. **Logo.** Replace `logo.svg`, run `build.py`, then number its paths:
   ```bash
   python3 my-brand/build.py && python3 "$SKILL/scripts/preview.py" my-brand --logo-map map.png
   ```
   Put the numbers in `logo: { accent, mark, word }`. Choose as accent the piece with the most character: an arrow, a dot, a spark. If the SVG has no wordmark, leave `word: []` and set `text`. If the mark is a single path, split it, or use the whole mark as the accent and leave `mark: []`.
2. **Colours.** Edit `C` at the top of `story.js`. Keep `hero` unique to the circle and `accent` to the logo piece and the things it causes, such as the button and the chosen option.
3. **Words.** Edit `words` and `end`. One to three short words on a line, three lines at most. Cut a line before shrinking it.
4. **Story.** Match each layout to what the line says. Read `references/story.md` first.
5. **Sound.** Read the sound section below.

For function names, options and how to write a new layout, read `references/engine.md`.

### 5. Look at it before rendering

```bash
python3 "$SKILL/scripts/preview.py" my-brand --audit
python3 "$SKILL/scripts/preview.py" my-brand --sheet sheet.png --every 1 --cols 6
```

The audit lists settled words that touch a tile or the hero. It must come back clean. It does not see custom drawings made in `behind`, `front` or `over`, so check those by eye.

Then open the contact sheet and read it as a viewer would:

- Can you follow the story with the sound off?
- Does something new happen every one to two seconds?
- Is every word on screen long enough to read twice?
- Look closely at transitions, such as beats 4.2, 8.4 and 21.5. Weak moments hide between scenes, not inside them.
- Is the end card still for at least two seconds?

Fix and repeat. The sheet takes seconds; a render takes longer.

### 6. Render and measure

```bash
python3 "$SKILL/scripts/finish.py" my-brand my-brand/output/my-brand-launch.mp4
```

This runs the HyperFrames check, renders at 60 fps, sets loudness to about −13.5 LUFS and prints the measurements. Afterwards, take a few frames from the finished MP4 and look at them, since that is the file people will see.

### 7. Hand over

Give the user the video, the story in a few lines, and what they must know:

- lines you invented
- the music source, and that they should confirm its licence covers their use
- that you checked frames and measured sound but cannot hear it, so they should watch it once with the sound on

## Sound

The film is cut to the music, so choose the track before fine-tuning the timing.

- `make_audio.py` generates original placeholder music and effects. They are free to use, but the music is plain. For a film someone will publish, use a real track.
- Find a track with the user's own library or a music skill such as `media-use`. Save it as `assets/audio/music.wav` (or `.mp3`, after deleting the `.wav`).
- Set `bpm` in `cues.json` to the track's true tempo, and `music_offset` to the seconds before its first downbeat. Every scene moves with the tempo automatically.
- Silence is the strongest effect here. `music_sections` leaves gaps before the accent strikes and while the approval waits. Keep both gaps.
- Each effect is `[name, beat, volume, seconds]`. Give one to every visible impact, and none to things nobody sees.

## Rules learned from real feedback

These came from a client who rejected earlier versions, so they are worth respecting:

- **Words and artwork never overlap.** Words live at x 60 to 890, artwork at x 920 and beyond. Overlap reads as a mistake, not as depth.
- **Flat only.** No 3D, bevels, glows or faux depth. Viewers called 3D "AI-ish".
- **Grown-up, not cartoon.** No faces, comic lettering or gag reactions. The circle shows feeling through movement alone.
- **Story before polish.** "Slow and generic" was the complaint about a film made of text and screenshots. Every scene needs a cause and a consequence.
- **Redraw, do not screenshot.** Simple shapes that stand for the product read faster than its real interface. Tell the user the interface is an illustration.
- **Do not repeat a composition** when the user asks for alternatives. Change the layout, palette and idea together.

## Reference files

- `references/story.md`: the beat sheet, how to adapt it to other products and lengths, and copy guidance. Read it before changing the story.
- `references/engine.md`: every option in `story.js`, the layout library, and how to add layouts and props. Read it before writing code.
