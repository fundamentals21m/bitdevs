#!/usr/bin/env python3
"""
The precedent test: BIP-110 compared against the past activations its
proponents cite as precedent (the CVE fixes, BIP42, SegWit via BIP-148),
on the four conditions that made those activations safe.
Companion to btc_consensus_ledger.png (plot_consensus_ledger.py).
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

plt.rcParams.update({"font.size": 11, "axes.facecolor": "#11151c",
                     "figure.facecolor": "#0b0e13", "savefig.facecolor": "#0b0e13",
                     "text.color": "#e6e6e6"})

TEAL, ORANGE, MAGENTA = "#1fa389", "#cc7518", "#e04586"
GRAY, INK, AMBER = "#8a92a0", "#e6e9ef", "#d8b26a"

cols = [("2010–13\nCVE fixes", ORANGE), ("BIP42\n(21M cap)", ORANGE),
        ("SegWit via\nBIP-148", "#f5f5f5"), ("BIP-110", MAGENTA)]
rows = [
    ("Fixes an active exploit or emergency",      ["✓", "✗", "✗", "claimed"]),
    ("Near-unanimous agreement it should ship",   ["✓", "✓", "△ economy yes,\nminers no", "✗"]),
    ("Demonstrated economic-majority backing",    ["✓", "✓", "✓", "✗"]),
    ("Rejects others' valid blocks to force it",  ["✗", "✗", "△ threatened\nonly", "✓ mandatory\nwindow"]),
]
nC, nR = len(cols), len(rows)

fig, ax = plt.subplots(figsize=(14, 8.2))
ax.text(-3.4, nR + 2.15, "The precedent test: is BIP-110 really 'just another fix'?",
        fontsize=16, fontweight="bold", color=INK, va="center")
ax.text(-3.4, nR + 1.55, "The activations BIP-110's proponents cite as precedent, scored on the conditions that made them safe.",
        fontsize=10, color=GRAY, va="center")

for i, (name, c) in enumerate(cols):
    ax.text(i + 0.5, nR + 0.22, name, ha="center", va="bottom", fontsize=10.5,
            color=c, fontweight="bold")
    if i == nC - 1:
        ax.add_patch(plt.Rectangle((i + 0.03, -0.03), 0.94, nR + 0.06, fill=False,
                     edgecolor=MAGENTA, lw=1.6, zorder=6))
for j, (crit, vals) in enumerate(rows):
    y = nR - 1 - j
    if j % 2 == 0:
        ax.add_patch(plt.Rectangle((-3.4, y), 3.4 + nC, 1.0, facecolor="#161b24",
                                   edgecolor="none", zorder=0))
    ax.text(-0.12, y + 0.5, crit, ha="right", va="center", fontsize=10.5, color=INK)
    for i, v in enumerate(vals):
        good = v.startswith("✓")
        bad = v.startswith("✗")
        c = TEAL if good else ("#5a6270" if bad else AMBER)
        if v == "claimed":
            c = AMBER
        ax.text(i + 0.5, y + 0.5, v, ha="center", va="center",
                fontsize=13 if len(v) < 3 else 8.5, color=c, fontweight="bold")
for i in range(nC + 1):
    ax.plot([i, i], [0, nR], color="#2a2f3b", lw=1)
for j in range(nR + 1):
    ax.plot([-3.4, nC], [j, j], color="#2a2f3b", lw=1)

ax.text((nC - 3.4) / 2, -0.55,
        "BIP-110 borrows the MECHANISM of past 0% activations without any of the conditions that made the mechanism safe.",
        ha="center", fontsize=11, color=MAGENTA, fontweight="bold")
ax.plot([-3.4, nC], [-1.05, -1.05], color="#2a2f3b", lw=1)
ax.text(-3.4, -1.35,
        "Assessments are qualitative. 'Claimed': proponents assert data-storage urgency; contested on bitcointalk.org topic 5563694.\n"
        "Sources: Bitcoin CVE disclosure history · BIP repository (bips.dev) · blog.lopp.net BIP-110 guide",
        fontsize=7.5, color="#5a6270", va="top")
ax.text(nC, -1.35, "bitdevs.magicinternetmath.com · Jul 2026",
        fontsize=7.5, color="#5a6270", va="top", ha="right")

ax.set_xlim(-3.6, nC + 0.2)
ax.set_ylim(-2.1, nR + 2.6)
ax.axis("off")
fig.tight_layout()
out = "btc_precedent_test.png"
fig.savefig(out, dpi=140)
print("wrote", out)
