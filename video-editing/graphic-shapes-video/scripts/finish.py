#!/usr/bin/env python3
"""Renders the final MP4, then measures it. usage: finish.py PROJECT OUT.mp4 [--fps 60]
Set HYPERFRAMES to override the command, e.g. HYPERFRAMES="node /path/plugin-cli.mjs"."""
import argparse, os, re, shlex, subprocess, sys
p = argparse.ArgumentParser(); p.add_argument("project"); p.add_argument("out"); p.add_argument("--fps", default="60"); a = p.parse_args()
D = os.path.abspath(os.path.expanduser(a.project)); out = os.path.abspath(os.path.expanduser(a.out)); cli = os.path.expanduser("~/.claude/skills/hyperframes/scripts/plugin-cli.mjs")
H = shlex.split(os.environ["HYPERFRAMES"]) if os.environ.get("HYPERFRAMES") else ["node", cli] if os.path.exists(cli) else ["npx", "--yes", "hyperframes"]
subprocess.run([sys.executable, f"{D}/build.py"], check=True); os.makedirs(os.path.dirname(out), exist_ok=True)
c = subprocess.run([*H, "check", "--json"], cwd=D, capture_output=True, text=True); print("check:", "ok" if re.search(r'"ok"\s*:\s*true', c.stdout) else "FAILED\n" + (c.stdout[-1500:] or c.stderr[-1500:]))
raw = os.path.splitext(out)[0] + ".raw.mp4"
r = subprocess.run([*H, "render", "--quality", "high", "--fps", a.fps, "--output", raw], cwd=D, capture_output=True, text=True)
if r.returncode or not os.path.exists(raw): sys.exit("render failed\n" + (r.stdout + r.stderr)[-2500:])
def measure(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
# Raise or lower the mix to -13.5 LUFS through a limiter. The picture is copied untouched.
gain = 0.0; loud, peak = measure(raw)
for _ in range(3):
    gain += -13.5 - loud
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-c:v", "copy", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false:attack=2:release=60,aresample=48000", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out], check=True)
    loud, peak = measure(out)
    if abs(loud + 13.5) < .5: break
os.remove(raw)
print(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate:format=duration,size", "-of", "default=nw=1", out], capture_output=True, text=True).stdout.strip())
print(f"loudness {loud} LUFS (aim -14 to -13), peak {peak} dBFS (at most -1), gain applied {gain:+.1f} dB")
if abs(gain) > 7: print("The mix is far from target: adjust music_volume and the fx volumes in cues.json instead of leaning on the limiter.")
