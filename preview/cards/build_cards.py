#!/usr/bin/env python3
"""Subject-led X / Open Graph cards (1200x630) for the bitdevs /content/<id>/ pages.

Writes preview/<id>-card.html for each spec below and renders it with headless Chrome to
content/<id>/og-image.png. Every number on a card is taken from that page's own text
(checked 2026-12-05). Run from anywhere:  python3 preview/cards/build_cards.py [id ...]
(shrincs, block-000001 and secp256k1-origin have hand-built cards in preview/.)
"""
import html, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TEAL, ORANGE, PINK = "#2bd5b3", "#ffa53e", "#ff5c8a"

def code(lines):
    return '<pre class="code">' + "\n".join(lines) + "</pre>"

def chips(items):
    return '<div class="chips">' + "".join(f'<span class="chip{" " + c if c else ""}">{t}</span>' for t, c in items) + "</div>"

def rows(items):
    return "".join(f'<div class="row"><span>{a}</span><b>{b}</b></div>' for a, b in items)

SPECS = {
 "binohash": dict(
   label="// a tx hash script can read", title="Binohash", size=104,
   sub="A transaction digest Bitcoin Script can read today, with no soft fork.",
   tag="BITVM BRIDGES",
   panel=f'''<div class="ph">pick 8 of 120 dummy sigs</div>
     <div class="eq">C(120, 8) ≈ 2<sup>40</sup></div>
     <div class="pt">FindAndDelete in OP_CHECKMULTISIG gives every subset its own sighash. Grind until one meets the proof-of-work target; the winning indices are the hash.</div>''',
   stats=[("4","sighash puzzles<br>pin every field"),("2⁴²","work per<br>puzzle"),("16","indices over<br>2 rounds"),("0","consensus<br>changes",)]),

 "op-if-bitcoin": dict(
   label="// opcode 0x63", title="OP_IF", size=120,
   sub="Every script pattern, transaction type and protocol layer that branches on OP_IF.",
   panel='<div class="ph">HTLC, the pattern behind Lightning</div>' + code([
     f'<span style="color:{TEAL}">OP_IF</span>',
     '  OP_SHA256 &lt;H&gt; OP_EQUALVERIFY',
     '  &lt;recipient&gt; OP_CHECKSIG',
     f'<span style="color:{TEAL}">OP_ELSE</span>',
     '  &lt;expiry&gt; OP_CHECKLOCKTIMEVERIFY',
     '  OP_DROP &lt;sender&gt; OP_CHECKSIG',
     f'<span style="color:{TEAL}">OP_ENDIF</span>']),
   stats=[("0x63","the<br>opcode"),("12","production<br>patterns"),("2009","in Script<br>since block 0"),("853 B","inscription<br>tapscript leaf")]),

 "covenants": dict(
   label="// limits on where coins can go next", title="Covenants", size=104,
   sub="Every covenant proposal, the math behind it, and the developer debates.",
   panel='<div class="ph">the competing proposals</div>' + chips([
     ("CTV · BIP-119","o"),("CSFS · BIP-348","o"),("APO · BIP-118","o"),("OP_CAT",""),("OP_TXHASH",""),
     ("OP_TX",""),("OP_VAULT",""),("MATT / CCV",""),("LNHANCE",""),("Graftleaf",""),("ColliderScript",""),("Slashing",""),
     ("Rusty's quartet","")]),
   stats=[("14","proposals<br>compared"),("6","things they<br>enable"),("Vaults","LN-Symmetry<br>Ark · BitVM"),("2010–26","full<br>timeline")]),

 "post-quantum": dict(
   label="// when a quantum computer arrives", title="Post-Quantum<br>Bitcoin", size=80,
   sub="Signature proposals, migration plans, and what to do with coins whose keys are exposed.",
   panel='<div class="ph">the legacy coin debate</div>' + rows([
     ("Camp 1","burn / freeze"),("Camp 2","allow recovery"),("Camp 3","middle ground")]) +
     '<div class="pt" style="margin-top:14px">Main proposal: BIP-360 / P2QRH (Pay to Quantum Resistant Hash).</div>',
   stats=[("~25%","of supply has<br>exposed keys"),("BIP-360","P2QRH"),("3,073 B","Falcon-5<br>signature"),("5,261 B","ML-DSA-3<br>signature")]),

 "btc-atlas": dict(
   label="// interactive topic explorer", title="BTC Atlas", size=104,
   sub="Every Bitcoin protocol topic, searchable and filterable, linked to its primary sources.",
   panel='<div class="ph">8 categories</div>' + chips([
     ("Soft Forks &amp; Script",""),("Covenants &amp; Vaults",""),("Tx Relay &amp; Fees",""),("Signatures &amp; Crypto",""),
     ("Lightning &amp; L2",""),("Privacy",""),("Mining &amp; Consensus",""),("Wallets &amp; Tools","")]),
   stats=[("70","topics"),("8","sources"),("Optech","BIPs · Delving<br>mailing list"),("8","categories")]),

 "bip110-chart": dict(
   label="// fork activation tracker", title="BIP-110<br>Activation<br>Watch", size=64,
   sub="Miner signalling vs.<br>every past fork attempt.",
   image="/btc_forks_success_vs_failed_bip110.png",
   stats=[("55%","fast-track<br>threshold"),("Sep 1","flag<br>day"),("21","past consensus<br>changes"),("0%","miner threshold<br>they all used")]),

 "governance": dict(
   label="// how bitcoin decides without a sovereign", title="Governance", size=92,
   sub="The BIP process, who edits BIPs, and the fights over Core and policy.",
   panel='<div class="ph">from the bitcoindev list</div>' + rows([
     ("1","Motion to activate BIP 3"),("2","Privatizing Bitcoin Core"),("3","Adding new BIP editors"),
     ("8","OP_RETURN spam"),("12","AI-assisted drafts")]),
   stats=[("15","mailing-list<br>threads"),("BIP 3","the new<br>BIP process"),("2013–17","block size<br>war"),("BIP30","the tragic<br>tale")]),

 "lightning-l2": dict(
   label="// payment channels and beyond", title="Lightning<br>&amp; L2", size=96,
   sub="How off-chain Bitcoin works, from HTLCs to Ark.",
   panel='<div class="ph">topics</div>' + chips([
     ("HTLCs","o"),("PTLCs","o"),("Channel jamming",""),("LN-Symmetry",""),("Splicing",""),("Dual funding",""),
     ("BOLT12 offers",""),("Onion messages",""),("Blinded paths",""),("Ecash",""),("Statechains",""),
     ("Submarine swaps",""),("Ark",""),("Liquid","")]),
   stats=[("25","topics"),("HTLC","hash +<br>timelock"),("BOLT12","offers"),("Ark","newest<br>L2 design")]),

 "relay-fees": dict(
   label="// how transactions reach miners", title="Relay &amp; Fees", size=96,
   sub="Mempool policy: replacement, packages, pinning and dust.",
   panel='<div class="ph">the full-RBF saga</div>' + rows([
     ("2016","BIP125 opt-in RBF"),("Oct 2022","zero-conf panic"),("Jul 2024","vulnerability disclosure"),
     ("2024","Core #30493: full-RBF default"),("later","#30592: the option removed")]),
   stats=[("17","policy<br>topics"),("TRUC","v3 relay"),("P2A","pay-to-<br>anchor"),("cluster","mempool")]),

 "signatures-crypto": dict(
   label="// the cryptography under every spend", title="Signatures<br>&amp; Crypto", size=96,
   sub="Schnorr, Taproot and everything built on them.",
   panel='<div class="ph">the BIPs</div>' + rows([
     ("BIP-340","Schnorr signatures"),("BIP-341","Taproot"),("BIP-327","MuSig2"),
     ("BIP-352","Silent payments"),("BIP-324","v2 P2P transport")]),
   stats=[("18","topics"),("32 B","x-only key<br>(vs 33)"),("FROST","threshold<br>signatures"),("CISA","cross-input<br>aggregation")]),

 "secp256k1-open-problems": dict(
   label="// security status of bitcoin's curve", title="secp256k1:<br>Open Problems", size=70,
   sub="What is proven, what is assumed, and how to judge the next “ECC is broken” claim.",
   panel=f'''<div class="ph">no one has broken it</div>
     <div class="eq">~2<sup>128</sup></div>
     <div class="pt" style="text-align:center">classical work to solve one key</div>''' + rows([
     ("Tier 1","offensive: weakens Bitcoin"),("Tier 2","defensive: strengthens it")]),
   stats=[("835–1,450","logical qubits<br>to break (2026)"),("~100","logical<br>qubits today"),("302","keys lost to<br>bad nonces"),("Lean","machine-<br>checked")]),
"p521": dict(
   label="// nist's largest prime curve", title="P-521", size=120,
   sub="Verified from first principles: parameters, the 1997 seed, the CVEs, and the Dec 2026 NSA advisory.",
   panel=f'''<div class="ph">field prime</div>
     <div class="eq">2<sup>521</sup> − 1</div>
     <div class="pt" style="text-align:center">y² = x³ − 3x + b</div>''' + rows([
     ("seed","lrand48 · 1997-08-08"),("vs C512","y² = x³ + 7 trails it")]),
   stats=[("~2<sup>260</sup>","classical<br>rho cost"),("~4,700","logical qubits<br>to break"),("60","sigs broke<br>PuTTY keys"),("P-384/521","not flagged by<br>NSA (Dec 2026)")]),
"p521-explorer": dict(
   label="// hover the curve", title="P-521<br>Curve Explorer", size=76,
   sub="Over the reals, mod small primes, and full size: exact coordinates of NIST's G through 200·G.",
   panel=f'''<div class="ph">reduced mod 503</div>
     <div class="eq">521 points</div>
     <div class="pt" style="text-align:center">y² = x³ − 3x + (b mod p)</div>''' + rows([
     ("full size","1·G … 200·G, 521-bit hex"),("compare","C512: y² = x³ + 7")]),
   stats=[("2<sup>521</sup> − 1","field<br>prime"),("200","multiples<br>of NIST's G"),("6","toy primes<br>to explore"),("132","hex digits<br>per coordinate")]),
"curve-search": dict(
   label="// glv vs. the discriminant", title="Curve Search", size=96,
   sub="Fast GLV or a large discriminant: on a prime field, not both.",
   panel=f'''<div class="ph">glv vs. safecurves</div>
     <div class="eq">|D| ≤ 4d</div>
     <div class="pt" style="text-align:center">d = degree of the cheap map</div>''' + rows([
     ("j = 1728","y² = x³ + ax keeps GLV"),("GLS","large D over F<sub>p²</sub>"),("bk511","rbitcoin BIP, verified")]),
   stats=[("11","curves built<br>and vetted"),("2<sup>258</sup>","largest |D|<br>(prime field)"),("2<sup>253.7</sup>","secp512j<br>twist rho"),("2<sup>108.7</sup>","secp256k1<br>twist rho")]),
"pollard-rho": dict(
   label="// ecdlp · the generic attack", title="Pollard's ρ", size=104,
   sub="Recover k from Q = k·G with one repeated point. On secp256k1 it still costs 2<sup>127</sup>.",
   panel=f'''<div class="ph">one repeated point solves it</div>
     <div class="eq" style="font-size:34px">k = (a<sub>j</sub> − a<sub>m</sub>) / (b<sub>m</sub> − b<sub>j</sub>)</div>
     <div class="pt" style="text-align:center">mod n, with X<sub>i</sub> = a<sub>i</sub>G + b<sub>i</sub>Q</div>''' + rows([
     ("toy curve","y² = x³ + 7 / F<sub>211</sub>"),("example","k = 40 in 26 steps"),("secp256k1","2<sup>127.03</sup> point ops")]),
   stats=[("√(πn/2)","expected<br>steps"),("199","points on the<br>toy curve"),("6","equivalent points<br>per class (GLV)"),("2<sup>127.03</sup>","secp256k1<br>best rho cost")]),
}

CSS = f"""
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1200px;height:630px;background:#11141b;overflow:hidden}}
body{{font-family:'Inter',sans-serif;color:#e6e9ef;position:relative;padding:60px 72px}}
.label{{font-family:'IBM Plex Mono',monospace;font-size:22px;color:{TEAL};letter-spacing:.04em;width:600px}}
h1{{font-weight:700;margin-top:20px;letter-spacing:-.02em;line-height:1.02;width:600px}}
.sub{{font-size:28px;color:#c9d1dc;margin-top:18px;line-height:1.3;width:560px}}
.panel{{position:absolute;right:72px;top:60px;width:440px;background:#181c25;border:2px solid #2e3442;border-top:5px solid {ORANGE};border-radius:8px;padding:20px 24px;font-family:'IBM Plex Mono',monospace}}
.ph{{font-size:15px;color:{ORANGE};text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin-bottom:12px}}
.eq{{font-family:'Inter',sans-serif;font-size:50px;font-weight:700;color:#fff;text-align:center;margin:8px 0 10px}}
.eq sup{{font-size:.55em}}
.pt{{font-size:15px;color:#c9d1dc;line-height:1.45}}
.code{{font-size:18px;line-height:1.55;color:#e6e9ef;white-space:pre}}
.row{{display:flex;gap:16px;font-size:16px;border-top:1px solid #2e3442;padding:7px 0}}
.row span{{color:{ORANGE};min-width:84px;font-weight:700}}
.row b{{color:#e6e9ef;font-weight:500}}
.chips{{display:flex;flex-wrap:wrap;gap:8px}}
.chip{{font-size:15px;padding:6px 10px;border:1px solid #3a4253;border-radius:4px;color:#c9d1dc;background:#11141b}}
.chip.o{{border-color:{ORANGE};color:{ORANGE}}}
.chart{{position:absolute;right:56px;top:60px;width:560px;border-radius:8px;border:2px solid #2e3442}}
.tag{{position:absolute;left:72px;top:18px;font-family:'IBM Plex Mono',monospace;font-size:14px;color:#11141b;background:{ORANGE};border-radius:3px;padding:3px 8px;font-weight:700}}
.stats{{position:absolute;left:72px;right:72px;bottom:104px;display:flex;gap:14px}}
.st{{flex:1;border-top:4px solid {TEAL};background:#181c25;border-radius:6px;padding:12px 14px}}
.st b{{display:block;font-family:'IBM Plex Mono',monospace;font-size:26px;color:{TEAL};white-space:nowrap}}
.st span{{display:block;font-family:'IBM Plex Mono',monospace;font-size:14px;color:#7d8597;margin-top:4px;line-height:1.3}}
.url{{position:absolute;left:72px;bottom:48px;font-family:'IBM Plex Mono',monospace;font-size:22px;color:#7d8597}}
"""

def page(pid, s):
    right = (f'<img class="chart" src="{(ROOT / s["image"].lstrip("/")).as_uri()}">' if "image" in s
             else f'<div class="panel">{s["panel"]}</div>')
    stats = "".join(f'<div class="st"><b>{a}</b><span>{b}</span></div>' for a, b in s["stats"])
    tag = f'<div class="tag">{s["tag"]}</div>' if s.get("tag") else ""
    return f"""<!DOCTYPE html>
<!-- X / Open Graph card for /content/{pid} (1200x630). GENERATED by preview/cards/build_cards.py; edit the spec there. -->
<html><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;700&family=Inter:wght@500;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
{tag}<div class="label">{s["label"]}</div>
<h1 style="font-size:{s["size"]}px">{s["title"]}</h1>
<p class="sub">{s["sub"]}</p>
{right}
<div class="stats">{stats}</div>
<div class="url">bitdevs.magicinternetmath.com/content/{pid}</div>
</body></html>
"""

def main(ids):
    for pid in ids or SPECS:
        src = ROOT / "preview" / f"{pid}-card.html"
        out = ROOT / "content" / pid / "og-image.png"
        src.write_text(page(pid, SPECS[pid]))
        subprocess.run([CHROME, "--headless=new", "--hide-scrollbars", "--window-size=1200,630",
                        "--virtual-time-budget=5000", f"--screenshot={out}", src.as_uri()],
                       check=True, capture_output=True)
        print("rendered", out.relative_to(ROOT))

if __name__ == "__main__":
    main(sys.argv[1:])
