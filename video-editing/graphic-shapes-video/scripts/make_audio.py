#!/usr/bin/env python3
"""Generates original placeholder music and sound effects (no samples, no licence needed). Standard library only.
usage: make_audio.py PROJECT [--keep-music]"""
import array, json, math, os, random, sys, wave
D = sys.argv[1]; SR = 32000; cues = json.load(open(f"{D}/cues.json")); BEAT = 60 / cues["bpm"]; out = f"{D}/assets/audio"; os.makedirs(out, exist_ok=True); R = random.Random(7)
def save(name, x, peak=.85):
    m = max(1e-9, max(abs(v) for v in x)); a = array.array("h", (int(v / m * peak * 32767) for v in x))
    if sys.byteorder == "big": a.byteswap()
    with wave.open(f"{out}/{name}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
def sweep(sec, f0, f1, env):   # band-limited noise sliding in pitch
    lo = hi = 0; x = []; n = int(sec * SR)
    for i in range(n):
        t = i / n; k = 1 - math.exp(-2 * math.pi * (f0 + (f1 - f0) * t) / SR); s = R.uniform(-1, 1); hi += k * (s - hi); lo += k * .35 * (hi - lo); x.append((hi - lo) * env(t))
    return x
save("whoosh", sweep(.5, 400, 4200, lambda t: math.sin(math.pi * t) ** 2), .6)
save("riser", sweep(.64, 250, 7000, lambda t: t ** 2.2), .7)
ph = 0; x = []
for i in range(int(1.6 * SR)):
    t = i / SR; ph += 2 * math.pi * (42 + 120 * math.exp(-t * 16)) / SR; x.append(math.sin(ph) * math.exp(-t * 3.4) + R.uniform(-1, 1) * .5 * math.exp(-t * 45))
save("impact", x)
save("pop", [math.sin(2 * math.pi * (520 + 900 * i / SR * 6) * i / SR) * math.exp(-i / SR * 38) * min(1, i / 60) for i in range(int(.3 * SR))], .7)
save("click", [(R.uniform(-1, 1) * math.exp(-i / SR * 400) + math.sin(2 * math.pi * 1800 * i / SR) * .5 * math.exp(-i / SR * 160)) for i in range(int(.2 * SR))], .8)
if "--keep-music" not in sys.argv:
    n = int((cues["beats"] * BEAT + .5) * SR); mix = [0.0] * n
    def add(at, sec, f):
        s = int(at * SR)
        for i in range(min(int(sec * SR), n - s)): mix[s + i] += f(i / SR)
    roots = [55.0, 43.65, 65.41, 49.0]; tri = lambda p: 2 * abs(2 * (p % 1) - 1) - 1
    for b in range(cues["beats"]):
        root = roots[b // 4 % 4]; t0 = b * BEAT
        add(t0, .28, lambda t: 1.0 * math.sin(2 * math.pi * (46 * t + 9 * (1 - math.exp(-t * 28)))) * math.exp(-t * 11))
        add(t0 + BEAT / 2, .07, lambda t: R.uniform(-1, 1) * .16 * math.exp(-t * 60))
        if b % 2: add(t0, .16, lambda t: R.uniform(-1, 1) * .30 * math.exp(-t * 24))
        for k in (.5, .75): add(t0 + BEAT * k, BEAT * .25, lambda t, f=root: .42 * tri(f * t) * min(1, t * 200) * math.exp(-t * 7))
        for k, m in enumerate((4, 6, 5, 8)): add(t0 + BEAT * k / 4, .3, lambda t, f=root * m: .11 * tri(f * t) * min(1, t * 400) * math.exp(-t * 13))
    save("music", mix, .8)
print("audio written to", out)
