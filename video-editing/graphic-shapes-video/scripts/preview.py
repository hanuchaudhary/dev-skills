#!/usr/bin/env python3
"""Fast checks in headless Chrome, without rendering a video.
  preview.py PROJECT --sheet out.png [--beats 0,1,2.5 | --every 1] [--cols 4]   contact sheet of frames
  preview.py PROJECT --audit                                                   words touched by tiles or the hero
  preview.py PROJECT --logo-map out.png                                        logo paths with their numbers
Set CHROME to the browser binary if it is not found."""
import argparse, glob, html, json, os, pathlib, re, shutil, subprocess, sys, tempfile
p = argparse.ArgumentParser(); p.add_argument("project"); p.add_argument("--sheet"); p.add_argument("--audit", action="store_true"); p.add_argument("--logo-map"); p.add_argument("--beats"); p.add_argument("--every", type=float, default=2); p.add_argument("--cols", type=int, default=4); a = p.parse_args()
D = os.path.abspath(os.path.expanduser(a.project))
def chrome():
    c = [os.environ.get("CHROME"), "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium", *(shutil.which(n) for n in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome")), *glob.glob(os.path.expanduser("~/.cache/puppeteer/chrome/*/*/chrome"))]
    for x in c:
        if x and os.path.exists(x): return x
    sys.exit("Chrome not found. Set CHROME=/path/to/chrome")
def run(script, height=1080, shot=None):
    page = f"""<!doctype html><meta charset=utf8><style>@font-face{{font-family:Urbanist;src:url(assets/fonts/urbanist.woff2);font-weight:100 900}}body{{margin:0;background:#8a8a8a}}canvas{{float:left;margin:2px}}</style><pre id=log></pre><script>onerror=(m,s,l)=>{{log.textContent+='ERROR '+m+' ('+String(s).split('/').pop()+':'+l+')\\n'}}</script><script src=data.js></script><script src=engine.js></script><script src=layouts.js></script><script src=story.js></script><script>
const say=m=>log.textContent+=m+'\\n';(async()=>{{try{{{script}}}catch(e){{say('ERROR '+(e.stack||e))}}say('DONE')}})()</script>"""
    f = os.path.join(D, f"_preview_{os.getpid()}.html"); tmp = tempfile.mkdtemp()
    try:
        open(f, "w", encoding="utf-8").write(page)
        cmd = [chrome(), "--headless", "--allow-file-access-from-files", "--hide-scrollbars", f"--user-data-dir={tmp}", f"--window-size=1920,{height}", "--virtual-time-budget=60000"]
        if shot: subprocess.run([*cmd, f"--screenshot={os.path.abspath(shot)}", pathlib.Path(f).as_uri()], stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL, timeout=180); return ""
        r = subprocess.run([*cmd, "--dump-dom", pathlib.Path(f).as_uri()], capture_output=True, text=True, timeout=180); m = re.search(r'<pre id="log">(.*?)</pre>', r.stdout, re.S); return html.unescape(m.group(1)) if m else "ERROR no output from Chrome"
    finally: os.path.exists(f) and os.remove(f); shutil.rmtree(tmp, ignore_errors=True)
START = "const film=ShapeFilm.create(STORY);await Promise.all(film.fonts.map(f=>document.fonts.load(f)));const c0=document.createElement('canvas');c0.width=1920;c0.height=1080;film.build(LOGO_SVG,c0);"
if a.audit:
    t = run(START + "const r=film.audit();r.forEach(say);say(r.length?r.length+' problems':'audit clean');").strip(); print(t.replace("\nDONE", "")); sys.exit(0 if "audit clean" in t else 1)
if a.sheet:
    cues = json.load(open(f"{D}/cues.json")); n = int(cues["beats"] / a.every); beats = [float(x) for x in a.beats.split(",")] if a.beats else [round(i * a.every + .01, 2) for i in range(n)]
    w = 1920 // a.cols - 4; h = w * 9 // 16
    err = run(START + "film.draw(1);"); 
    if "ERROR" in err: sys.exit(err)
    run(START + f"for(const b of {beats}){{film.draw(b*film.bt);const c=document.createElement('canvas');c.width={w*2};c.height={h*2};c.style.width='{w}px';const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c0,0,0,{w*2},{h*2});x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,{h*2-34},96,34);x.fillStyle='#fff';x.font='24px sans-serif';x.fillText('b '+b,10,{h*2-9});document.body.append(c)}}log.remove();", (h + 4) * -(-len(beats) // a.cols), a.sheet); print(a.sheet, len(beats), "frames")
if a.logo_map:
    run("log.remove();document.body.style.background='#fff';document.body.style.font='28px sans-serif';const d=document.createElement('div');d.innerHTML=LOGO_SVG;const n=d.querySelectorAll('path').length;for(let i=0;i<n;i++){const q=document.createElement('div');q.style.cssText='float:left;width:440px;height:220px;margin:16px;border:1px solid #ccc';q.innerHTML='path '+i+LOGO_SVG;q.querySelectorAll('path').forEach((e,k)=>{e.setAttribute('fill',k===i?'#e0218a':'#ddd');e.style.fill=k===i?'#e0218a':'#ddd'});const s=q.querySelector('svg');if(!s.getAttribute('viewBox'))s.setAttribute('viewBox','0 0 '+parseFloat(s.getAttribute('width'))+' '+parseFloat(s.getAttribute('height')));s.setAttribute('width',420);s.setAttribute('height',160);document.body.append(q)}var say=()=>{};", 1080, a.logo_map); print(a.logo_map)
