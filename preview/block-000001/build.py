#!/usr/bin/env python3
"""
Build /content/block-000001/index.html (the Block #000001 slides, site edition)
from the Claude Slides deck sources in preview/block-000001/project/.

- Slide order comes from project/deck.json.
- Speaker notes (<aside>) are stripped: they are presenter-only.
- Bracketed placeholders listed in DROP are removed for the public page.
- Colours are remapped to the site's terminal palette.

Run from anywhere:  python3 preview/block-000001/build.py
"""
import json
import re
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent.parent
SRC = HERE / "project"
OUT = REPO / "content" / "block-000001" / "index.html"

# exact strings removed from the public page (each must occur exactly once)
DROP = [
    ' [Year started]',
    '<p>[Evan’s topics]</p>\n',
]
COLOURS = {"#2BD4BD": "#2bd5b3", "#F7931A": "#ffa53e"}

deck = json.loads((SRC / "deck.json").read_text())
frames = []
for n, sid in enumerate(deck["order"], 1):
    html = (SRC / "slides" / f"{sid}.html").read_text()
    html = re.sub(r"<aside>.*?</aside>\n?", "", html, flags=re.S)
    for d in DROP:
        if d in html:
            assert html.count(d) == 1, (sid, d)
            html = html.replace(d, "")
    for a, b in COLOURS.items():
        html = html.replace(a, b)
    m = re.match(r'<section id="([^"]+)"( class="([^"]*)")?>', html)
    assert m and m.group(1) == sid, sid
    classes = ("slide " + (m.group(3) or "")).strip()
    html = html.replace(m.group(0), f'<section class="{classes}">', 1)
    html = html.replace("</section>", f'<p class="slide-num">{n:02d}/{len(deck["order"]):02d}</p>\n</section>', 1)
    frames.append(f'<div class="frame" id="slide-{n}" data-id="{sid}">\n{html.strip()}\n</div>')

for d in DROP:
    assert not any(d in f for f in frames), d

template = (HERE / "page-template.html").read_text()
assert template.count("{{SLIDES}}") == 1 and template.count("{{COUNT}}") == 1
page = template.replace("{{SLIDES}}", "\n".join(frames)).replace("{{COUNT}}", str(len(frames)))
OUT.write_text(page)
print(f"wrote {OUT} with {len(frames)} slides")
