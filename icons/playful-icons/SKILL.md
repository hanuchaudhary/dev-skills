---
name: playful-icons
description: Draw glossy, raised app icons in the "playful icons" style (squircle tile, chunky 3D glyph; light, dark-glow and colour versions), in the manner of this app's sidebar icons and everygen.ai. Use whenever the user asks for playful icons, app icons, sidebar or tool icons, or wants an icon created, revamped, restyled or "like the other icons", even if they do not name the style.
---

# Playful icons

## What the user gets

For every icon asked for, one variation of each type, side by side, at 76px and at sidebar size (20px):

1. **Light**: near-white tile, black glossy glyph.
2. **Dark**: near-black tile, white glyph, coloured glow from the bottom.
3. **Colour**: two-tone gradient tile, white glyph.

Do not ask questions first and do not offer more options unasked. Show the sheet, say which one you would pick in a line, and ask which codes (`A1`, `B3`) to apply. Change no app code until they pick.

## Steps

1. Write a spec file in the scratchpad, one entry per icon:

```json
{"icons": [{"name": "chart", "label": "Analytics", "color": ["#7C9BFF", "#3550F0"],
  "glyph": "<rect x='4.4' y='12' width='4.2' height='7.4' rx='1.5'/><rect x='9.9' y='8.4' width='4.2' height='11' rx='1.5'/><rect x='15.4' y='4.6' width='4.2' height='14.8' rx='1.5'/>"}]}
```

2. Run `python3 <skill dir>/scripts/playful_icons.py spec.json <out dir>`. It writes `sheet.html` and one 256px SVG per icon and style.
3. Look at the sheet yourself in a browser before sending it. A file outside the project cannot be read by browser tools, so copy it to a temporary file the dev server serves (`apps/client/public/__tmp_icons.html`), screenshot, then delete it. Fix shapes that are muddy at 20px or clipped.
4. Send `sheet.html` to the user.

## Drawing the glyph

The script adds the tile, gradients, bevel, shadow and rim. You write only the shapes.

- Canvas is 24x24. Keep the glyph inside 3.4 to 20.6 and optically centred.
- Chunky and solid. Bars at least 4 wide, strokes 1.6 to 2.6, corners rounded (`rx` 1.4 or more). Their look comes from the bevel, which needs thickness to show.
- One idea per icon, two to four main shapes. Detail vanishes at 20px.
- Depth comes from layering: a second shape behind at `opacity='.55'`.
- Filled shapes need no `fill`. For strokes use `fill='none' stroke='{ink}'`. For a detail cut into a white or black shape use `fill='{accent}'`.
- Use single quotes inside the glyph string.

## Colour

- `color` is top then bottom. The bottom also tints the dark glow and the bevel.
- Liked: blue `#4DB2FF`/`#1460F0`, indigo `#7C9BFF`/`#3550F0`, violet `#C38BFF`/`#7A2CE6`, pink `#FF6FAE`/`#EC1C74`, red `#FF7466`/`#EE2430`, cyan `#38D0F2`/`#0A7FE6`.
- No yellow, amber, emerald or green: the user rejected them.
- Give neighbouring icons different colours so a sidebar is easy to scan.

## The reference look

From everygen.ai's icons (home, folder, video, image, MCP) and this app's `apps/client/src/components/app-icon.tsx`:

- Soft-cornered squircle with a thin light rim.
- The glyph looks moulded, not flat: bright top edge, tinted lower edge, soft shadow below. White glyphs fade slightly toward the bottom.
- Light tiles carry near-black glyphs. Dark tiles carry white glyphs over a coloured glow. Colour tiles run a vivid vertical gradient.

Flat shapes on a gradient were rejected twice, so keep the bevel.

## More from everygen.ai's tool icons

Look at them again on everygen.ai when a request needs more range. What they do beyond the basics:

- **Frosted layers:** a second shape at `opacity='.5'` to `.7` behind or across the main one (two people, stacked film frames, timeline bars).
- **Tilt:** tools held at an angle (megaphone, pen, eraser) read as objects rather than symbols. Use `transform='rotate(-30 12 12)'`.
- **Small accents:** two or three short marks or dots next to the object (megaphone rays, eraser crumbs). Drop them if they vanish at 20px.
- **Thick rounded lines:** pen, microphone stand and download tray are fat strokes with round caps, 2 to 2.6 wide here.
- **Graphite tile:** a dark grey `color` pair such as `#55575E`/`#2F3136` gives a quiet option for editor-like tools.

## Applying a pick in this app

In `app-icon.tsx`, set the icon's `TILES` entry and, if the shape changed, its `glyphs` entry. Glossy needs `gloss: true`:

- Light: `{ kind: "light", gloss: true }`
- Dark: `{ kind: "dark", glow: <bottom>, gloss: true }`
- Colour: `{ kind: "color", from: <top>, to: <bottom>, gloss: true }`

In the JSX glyph, `{ink}` and `{accent}` become the `ink` and `accent` arguments. Typecheck the client, then render the real component and screenshot it.
