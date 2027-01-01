#!/usr/bin/env python3
"""Writes index.html and data.js from cues.json and assets/. Run after every change to cues, logo or audio files."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); cues = json.load(open(f"{D}/cues.json")); B = 60 / cues["bpm"]; total = round(cues["beats"] * B, 3)
svg = open(f"{D}/assets/logo/logo.svg", encoding="utf-8").read()
js = lambda v: json.dumps(v).replace("</", "<\\/")
open(f"{D}/data.js", "w", encoding="utf-8").write(f"window.CUES = {js({k: cues[k] for k in ('bpm', 'beats')})};\nwindow.LOGO_SVG = {js(svg)};\n")
def file_for(name):
    for ext in ("", ".wav", ".mp3"):
        if os.path.isfile(f"{D}/assets/audio/{name}{ext}"): return name + ext
    sys.exit(f"Missing assets/audio/{name}(.wav|.mp3). Run scripts/make_audio.py or add the file.")
tags = []
def audio(i, src, start, length, vol, track, offset=0, fade=0):
    length = min(length, total - start - .005)
    if length > 0: tags.append(f'<audio id="{i}" class="clip" src="assets/audio/{src}" data-start="{start:.3f}" data-duration="{length:.3f}" data-media-start="{offset:.3f}" data-volume="{vol:.3f}" data-fade-in="0" data-fade-out="{fade}" data-track-index="{track}"></audio>')
music = file_for(cues["music"]); lead = cues.get("music_offset", 0)   # seconds before the first downbeat in the file
for n, (a, z) in enumerate(cues["music_sections"]): audio(f"music-{n+1}", music, a * B, (z - a) * B, cues["music_volume"], 2, a * B + lead, .25 if z >= cues["beats"] else .03)
ends = {}
for n, (name, beat, vol, length) in enumerate(cues["fx"]):
    s = beat * B; t = next(k for k in range(3, 40) if ends.get(k, -1) <= s + 1e-6); ends[t] = s + length; audio(f"fx-{n+1}", file_for(name), s, length, vol, t)
open(f"{D}/index.html", "w", encoding="utf-8").write(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>Graphic shapes film</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face {{ font-family: 'Urbanist'; src: url('assets/fonts/urbanist.woff2') format('woff2'); font-weight: 100 900; font-style: normal }}
* {{ margin: 0; padding: 0; box-sizing: border-box }}
html, body {{ width: 1920px; height: 1080px; overflow: hidden }}
#root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden }}
#stage {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1920" data-height="1080">
<canvas id="stage" width="1920" height="1080"></canvas>
{chr(10).join(tags)}
</div>
<script src="data.js"></script>
<script src="engine.js"></script>
<script src="layouts.js"></script>
<script src="story.js"></script>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
tl.set({{}}, {{}}, {total});
window.__timelines["main"] = tl;
const film = ShapeFilm.create(STORY);
let ready = false, want = 0;
window.addEventListener("hf-seek", (e) => {{ want = e.detail.time; if (ready) film.draw(want); }});
window.__hf = window.__hf || {{}};
window.__hf.buildReady = window.__hf.buildReady || {{}};
window.__hf.buildReady.film = Promise.all(film.fonts.map((f) => document.fonts.load(f))).then(() => {{ film.build(LOGO_SVG, document.getElementById("stage")); ready = true; film.draw(want); }});
</script>
</body>
</html>
""")
print(f"index.html: {total}s, {cues['beats']} beats at {cues['bpm']} BPM, {len(tags)} audio clips")
