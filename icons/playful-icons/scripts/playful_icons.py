#!/usr/bin/env python3
import json
import sys
from pathlib import Path

SQUIRCLE = "M12 0C17.7 0 20.6 0 22.3 1.7S24 6.3 24 12s0 8.6-1.7 10.3S17.7 24 12 24s-8.6 0-10.3-1.7S0 17.7 0 12s0-8.6 1.7-10.3S6.3 0 12 0Z"

STYLES = ("light", "dark", "colour")


def stop(offset, color, opacity=1):
    return f'<stop offset="{offset}" stop-color="{color}" stop-opacity="{opacity}"/>'


def vertical(uid, stops):
    return f'<linearGradient id="{uid}" x1="0" y1="0" x2="0" y2="1">{stops}</linearGradient>'


def paint(style, top, bottom):
    if style == "light":
        return {
            "tile": ("#FCFCFD", "#EDEDEF"),
            "ink": stop(0, "#0B0B0D") + stop(0.45, "#1B1B20") + stop(1, "#4A4A52"),
            "accent": "#F4F4F6",
            "drop": ("#000", 0.22),
            "shade": ("#000", 0.15),
            "shine": 0.45,
        }
    white = stop(0, "#fff") + stop(0.5, "#FDFDFD") + stop(1, "#fff", 0.83)
    if style == "dark":
        return {
            "tile": ("#2C2C31", "#09090B"),
            "ink": white,
            "accent": "#15151A",
            "drop": ("#000", 0.5),
            "shade": (bottom, 0.45),
            "shine": 1,
        }
    return {
        "tile": (top, bottom),
        "ink": white,
        "accent": bottom,
        "drop": (bottom, 0.5),
        "shade": (bottom, 0.45),
        "shine": 1,
    }


def icon_svg(uid, glyph, style, top, bottom, size):
    p = paint(style, top, bottom)
    ink = f"url(#{uid}g)"
    body = glyph.replace("{ink}", ink).replace("{accent}", p["accent"])
    glow = ""
    glow_path = ""
    if style == "dark":
        glow = (
            f'<radialGradient id="{uid}o" cx="12" cy="25.5" r="12.5" gradientUnits="userSpaceOnUse">'
            + stop(0, bottom)
            + stop(0.55, bottom, 0.45)
            + stop(1, bottom, 0)
            + "</radialGradient>"
        )
        glow_path = f'<path d="{SQUIRCLE}" fill="url(#{uid}o)"/>'
    rim = "#00000012" if style == "light" else f"url(#{uid}r)"
    rim_top = 0.25 if style == "dark" else 0.65
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 24 24">'
        "<defs>"
        + vertical(f"{uid}t", stop(0, p["tile"][0]) + stop(1, p["tile"][1]))
        + glow
        + f'<linearGradient id="{uid}g" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="20">{p["ink"]}</linearGradient>'
        + vertical(
            f"{uid}r",
            stop(0, "#fff", rim_top)
            + stop(0.3, "#fff", 0)
            + stop(0.8, "#fff", 0)
            + stop(1, "#fff", 0.35),
        )
        + f'<filter id="{uid}f" x="-40%" y="-40%" width="180%" height="190%" color-interpolation-filters="sRGB">'
        '<feGaussianBlur in="SourceAlpha" stdDeviation=".6"/><feOffset dy=".85" result="o"/>'
        f'<feFlood flood-color="{p["drop"][0]}" flood-opacity="{p["drop"][1]}"/><feComposite in2="o" operator="in" result="drop"/>'
        '<feGaussianBlur in="SourceAlpha" stdDeviation=".22" result="s"/>'
        '<feOffset in="s" dy="-.55" result="u"/><feComposite in="SourceAlpha" in2="u" operator="out" result="be"/>'
        f'<feFlood flood-color="{p["shade"][0]}" flood-opacity="{p["shade"][1]}"/><feComposite in2="be" operator="in" result="bottom"/>'
        '<feOffset in="s" dy=".45" result="d"/><feComposite in="SourceAlpha" in2="d" operator="out" result="te"/>'
        f'<feFlood flood-color="#fff" flood-opacity="{p["shine"]}"/><feComposite in2="te" operator="in" result="top"/>'
        '<feMerge><feMergeNode in="drop"/><feMergeNode in="SourceGraphic"/><feMergeNode in="bottom"/><feMergeNode in="top"/></feMerge>'
        "</filter></defs>"
        f'<path d="{SQUIRCLE}" fill="url(#{uid}t)"/>{glow_path}'
        f'<path d="{SQUIRCLE}" fill="none" stroke="{rim}" stroke-width=".55"/>'
        f'<g fill="{ink}" filter="url(#{uid}f)">{body}</g></svg>'
    )


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: playful_icons.py spec.json out_dir")
    spec = json.loads(Path(sys.argv[1]).read_text())
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    rows = []
    count = 0
    for letter, icon in zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ", spec["icons"]):
        top, bottom = icon["color"]
        cells = [f"<b>{letter}. {icon['label']}</b>"]
        for number, style in enumerate(STYLES, 1):
            sizes = []
            for size in (76, 20):
                count += 1
                sizes.append(icon_svg(f"p{count}", icon["glyph"], style, top, bottom, size))
            file = out / f"{icon['name']}-{style}.svg"
            file.write_text(icon_svg(f"{icon['name']}-{style}", icon["glyph"], style, top, bottom, 256))
            cells.append(f"<div>{''.join(sizes)}<small>{letter}{number}</small></div>")
        rows.append("".join(cells))
    head = "".join(f"<small>{n}. {s.title()}</small>" for n, s in enumerate(STYLES, 1))
    page = (
        '<!doctype html><meta charset="utf-8"><title>Playful icons</title>'
        "<style>body{font:13px system-ui;margin:0;padding:20px;background:#fff;color:#222}"
        "main{display:grid;grid-template-columns:130px repeat(3,1fr);gap:18px 10px;align-items:center}"
        "div{display:flex;align-items:flex-end;gap:8px}small{color:#777}</style>"
        f"<main><span></span>{head}{''.join(rows)}</main>"
    )
    sheet = out / "sheet.html"
    sheet.write_text(page)
    print(sheet)


if __name__ == "__main__":
    main()
