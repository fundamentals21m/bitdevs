#!/usr/bin/env python3
"""
Bitcoin forks — miner signalling vs. time until activation.
SUCCESSFUL soft forks highlighted; FAILED forks dimmed; BIP-110 (live, June 2026)
marked "YOU ARE HERE". x=0 = activation date.
Points = sourced dated milestones; lines = approximate trajectories (not block-res).
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from datetime import date

plt.rcParams.update({"font.size": 11, "axes.facecolor": "#11151c",
                     "figure.facecolor": "#0b0e13", "savefig.facecolor": "#0b0e13",
                     "text.color": "#e6e6e6", "axes.labelcolor": "#e6e6e6",
                     "xtick.color": "#b8b8b8", "ytick.color": "#b8b8b8",
                     "axes.edgecolor": "#333b47"})

def mo(d, t0):
    return (d - t0).days / 30.44

fig, ax = plt.subplots(figsize=(15, 8.5))

# ---------- FAILED (dimmed) ----------
failed = [
    ("Bitcoin XT (BIP101)", "#e74c3c", date(2016,1,11),
        [(date(2015,8,15),1.0),(date(2015,9,15),0.8),(date(2015,11,1),0.6),(date(2016,1,11),0.8)]),
    ("BIP100 (coinbase vote)", "#f1c40f", date(2016,2,1),
        [(date(2015,8,15),10.0),(date(2015,10,1),27.0),(date(2015,11,15),52.0),
         (date(2015,12,15),45.0),(date(2016,2,1),8.0)]),
    ("Bitcoin Classic (BIP109)", "#e67e22", date(2016,5,1),
        [(date(2016,2,15),3.0),(date(2016,3,1),6.0),(date(2016,3,26),3.0),(date(2016,5,1),1.0)]),
    ("Bitcoin Unlimited", "#8e44ad", date(2017,8,1),
        [(date(2016,11,1),5.0),(date(2017,1,15),18.0),(date(2017,3,15),43.0),
         (date(2017,5,1),38.0),(date(2017,7,11),40.4),(date(2017,8,1),25.0)]),
    ("SegWit2x (NYA / BTC1)", "#e84393", date(2017,11,16),
        [(date(2017,6,14),65.0),(date(2017,6,23),80.0),(date(2017,7,21),90.0),
         (date(2017,9,15),92.0),(date(2017,11,8),90.0)]),
]
DIM = 0.22
for label, color, t0, pts in failed:
    xs = [mo(d, t0) for d, _ in pts]; ys = [v for _, v in pts]
    ax.plot(xs, ys, "-o", color=color, lw=1.4, ms=3.5, alpha=DIM,
            label=f"✗  {label}  (failed)", zorder=2)
    ax.scatter([xs[-1]], [ys[-1]], s=70, marker="X", color=color, alpha=DIM, zorder=2)

# ---------- SUCCESSFUL (highlighted) ----------
success = [
    ("CSV (BIP68/112/113)", "#1abc9c", date(2016,6,21), date(2016,7,4),
        [(date(2016,5,10),55.0),(date(2016,6,1),85.0),(date(2016,6,21),96.5)]),
    ("SegWit (BIP141)", "#f5f5f5", date(2017,8,9), date(2017,8,24),
        [(date(2016,11,15),25.0),(date(2017,1,1),25.0),(date(2017,3,1),30.0),
         (date(2017,5,1),30.0),(date(2017,6,15),45.0),(date(2017,7,21),80.0),(date(2017,8,9),95.0)]),
    ("Taproot (BIP341, Speedy Trial)", "#3aa0ff", date(2021,6,12), date(2021,11,14),
        [(date(2021,5,4),63.0),(date(2021,6,12),90.0)]),
]
for label, color, lockin, activ, pts in success:
    t0 = activ
    xs = [mo(d, t0) for d, _ in pts]; ys = [v for _, v in pts]
    ax.plot(xs, ys, "-", color=color, lw=8, alpha=0.16, zorder=3, solid_capstyle="round")  # glow
    ax.plot(xs, ys, "-o", color=color, lw=3.2, ms=8, label=f"✓  {label}  (activated)", zorder=6)
    ax.scatter([xs[-1]], [ys[-1]], s=320, marker="*", color=color,
               edgecolor="black", lw=0.9, zorder=7)
    ax.plot([xs[-1], 0], [ys[-1], ys[-1]], ls="--", lw=1.6, color=color, alpha=0.9, zorder=5)
    ax.scatter([0], [ys[-1]], s=110, marker="o", color=color, edgecolor="white", lw=1.3, zorder=7)

ax.annotate("★ lock-in → ● activated", (0, 96.5), textcoords="offset points",
            xytext=(8, 2), fontsize=8.5, color="#f5f5f5", fontweight="bold")
ax.annotate("Taproot locked in 5 mo\nbefore activation (by design)",
            (-2.6, 90), textcoords="offset points", xytext=(6, -34),
            fontsize=8, color="#3aa0ff", fontweight="bold")

# ---------- BIP-110 (LIVE — you are here) ----------
bip110_t0 = date(2026,9,1)          # UASF flag-day activation (~block 965,664)
now = date(2026,7,28)
b_pts = [(date(2026,5,15),0.05),(date(2026,6,22),0.31),(date(2026,6,27),0.31),
         (date(2026,7,9),1.0),(date(2026,7,19),0.81),(date(2026,7,22),0.85),(now,3.0)]
bxs = [mo(d, bip110_t0) for d,_ in b_pts]; bys = [v for _,v in b_pts]
BIP = "#ff2a2a"
ax.plot(bxs, bys, "-o", color=BIP, lw=3.2, ms=7, zorder=8,
        label="◉  BIP-110 (LIVE · UASF, Sep 2026)")
# dotted to flag-day activation
ax.plot([bxs[-1], 0], [bys[-1], bys[-1]], ls=":", lw=2.0, color=BIP, alpha=0.9, zorder=7)
ax.scatter([0], [bys[-1]], s=120, marker="D", color=BIP, edgecolor="white", lw=1.2, zorder=8)
ax.annotate("UASF flag-day:\nactivates regardless\nof miner signal", (0, bys[-1]),
            textcoords="offset points", xytext=(6, 26), fontsize=7.5, color=BIP, fontweight="bold")
# YOU ARE HERE arrow — placed in clear space below the legend, drawn on top
ax.annotate("YOU ARE HERE  (Jul 28, 2026)\nBIP-110 miner signalling ~3%\nOCEAN default-signalling since Jul 15\n55% fast-track threshold not met",
            xy=(bxs[-1], bys[-1]), xytext=(-4.7, 17),
            arrowprops=dict(arrowstyle="-|>", color=BIP, lw=2.4,
                            connectionstyle="arc3,rad=-0.15", zorder=30),
            fontsize=9.5, color=BIP, fontweight="bold", zorder=31,
            bbox=dict(boxstyle="round,pad=0.4", fc="#1a1012", ec=BIP, lw=1.4, alpha=1.0))

# mandatory signalling window (block 961,632, ~Aug 9)
mand_x = mo(date(2026,8,9), bip110_t0)
ax.axvline(mand_x, ls="--", lw=1.2, color=BIP, alpha=0.55, zorder=2)
ax.text(mand_x - 0.08, 34, "mandatory signalling window opens\n(block 961,632 · ~Aug 9)",
        rotation=90, fontsize=7.5, color=BIP, alpha=0.9, va="bottom", ha="right")

# ---------- reference lines ----------
ax.axvline(0, color="#cfcfcf", lw=1.6, zorder=2)
ax.text(0.12, 98.5, "ACTIVATION (t=0)", fontsize=9.5, color="#cfcfcf", fontweight="bold")
ax.axvline(-3, ls="--", lw=1.0, color="#3a4350")
ax.text(-3.05, 98.5, "3 months prior", fontsize=8.5, color="#6b7480", ha="right")
for y, txt in [(95,"95% (CSV / SegWit)"),(90,"90% (Taproot)"),
               (80,"80% (SegWit2x)"),(75,"75% (XT / Classic)"),(55,"55% (BIP-110 fast-track)")]:
    ax.axhline(y, ls=":", lw=0.8, color="#2c333d")
    ax.text(-9.85, y+0.4, txt, fontsize=7.5, color="#6b7480")

ax.set_title("Bitcoin Forks — Successful Activations vs. Failed Attempts  (and where BIP-110 stands today)",
             fontsize=14.5, fontweight="bold", pad=14)
ax.set_ylabel("Share of miner hashpower / blocks signalling  (%)")
ax.set_xlabel("Months until activation  (0 = activation date)")
ax.set_ylim(0, 100); ax.set_xlim(-10, 0.9)
ax.set_xticks(range(-10, 1))
ax.grid(True, alpha=0.12)
ax.legend(loc="center left", framealpha=0.92, facecolor="#11151c",
          edgecolor="#333b47", fontsize=8.5)

fig.text(0.5, 0.012,
         "Points = sourced dated milestones; lines = approximate trajectories (not block-by-block). "
         "Failed forks dimmed. BIP-110 is a UASF (node-activated) — miner signalling shown for context; it activates at the flag-day regardless.",
         ha="center", fontsize=7.8, color="#7a828f")

out = "btc_forks_success_vs_failed_bip110.png"
fig.tight_layout(rect=[0, 0.03, 1, 1])
fig.savefig(out, dpi=150)
print("wrote", out)
