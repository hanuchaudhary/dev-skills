#!/usr/bin/env python3
"""Creates a ready-to-render project. usage: new_project.py DEST [--type launch|intro]"""
import argparse, os, shutil, subprocess, sys
p = argparse.ArgumentParser(); p.add_argument("dest"); p.add_argument("--type", choices=("launch", "intro"), default="launch"); a = p.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, "..", "assets", "starter"); dest = os.path.abspath(os.path.expanduser(a.dest))
if os.path.exists(dest) and os.listdir(dest): sys.exit(f"{dest} is not empty. Choose a new folder.")
shutil.copytree(src, dest, dirs_exist_ok=True, ignore=shutil.ignore_patterns("story-*.js", "cues-*.json", "__pycache__"))
shutil.copy(f"{src}/story-{a.type}.js", f"{dest}/story.js"); shutil.copy(f"{src}/cues-{a.type}.json", f"{dest}/cues.json"); os.makedirs(f"{dest}/output", exist_ok=True)
subprocess.run([sys.executable, f"{here}/make_audio.py", dest], check=True); subprocess.run([sys.executable, f"{dest}/build.py"], check=True); print("project:", dest)
