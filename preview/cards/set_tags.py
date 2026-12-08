#!/usr/bin/env python3
"""Point og:image / twitter:image of each /content/<id>/index.html at its own og-image.png.
Exact-string, count-asserted. Default is a dry run; pass --write to change files."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
IDS = "binohash op-if-bitcoin covenants post-quantum btc-atlas bip110-chart governance lightning-l2 relay-fees signatures-crypto secp256k1-open-problems p521 p521-explorer".split()
write = "--write" in sys.argv
for pid in IDS:
    f = ROOT / "content" / pid / "index.html"; s = f.read_text()
    new = f"https://bitdevs.magicinternetmath.com/content/{pid}/og-image.png?v=1"
    imgs = re.findall(r'<meta (?:property="og:image"|name="twitter:image") content="([^"]*)"', s)
    assert len(imgs) == 2 and len(set(imgs)) == 1, (pid, imgs)
    old = imgs[0]; assert s.count(f'content="{old}"') == 2, pid
    s2 = s.replace(f'content="{old}"', f'content="{new}"')
    notes = []
    if '<meta name="twitter:card" content="summary">' in s2:
        assert s2.count('<meta name="twitter:card" content="summary">') == 1
        s2 = s2.replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">'); notes.append("card->large")
    if 'og:image:width' not in s2:
        a = f'<meta property="og:image" content="{new}">'; assert s2.count(a) == 1, pid
        s2 = s2.replace(a, a + '\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">'); notes.append("+size")
    print(f"{pid:26} {old} -> own card {' '.join(notes)}")
    if write: f.write_text(s2)
print("WROTE" if write else "dry run only")
