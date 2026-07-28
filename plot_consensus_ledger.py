#!/usr/bin/env python3
"""
The consensus-change ledger: every Bitcoin consensus change since 2009, its
activation mechanism, the miner-signalling threshold it required, and WHY the
0% rows were safe (unanimity) — versus BIP-110, which lacks it.
Companion to btc_forks_success_vs_failed_bip110.png (plot_forks4.py).
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

plt.rcParams.update({"font.size": 11, "axes.facecolor": "#11151c",
                     "figure.facecolor": "#0b0e13", "savefig.facecolor": "#0b0e13",
                     "text.color": "#e6e6e6"})

TEAL, ORANGE, PURPLE, MAGENTA = "#1fa389", "#cc7518", "#9668e6", "#e04586"
GRAY, INK, AMBER = "#8a92a0", "#e6e9ef", "#d8b26a"
MECH_COLOR = {"UASF": ORANGE, "Secret UASF": ORANGE, "R-UASF": MAGENTA,
              "UA-HF": PURPLE, "MASF": TEAL}

# (year, change, mech, thr, why-no-miner-vote)
LEDGER = [
    ("2009", "Lock time",              "UASF",   0, "One client, a handful of users — upgrading WAS consensus."),
    ("2010", "1 MB block limit",       "UASF",   0, "Satoshi shipped it quietly; no economy on the line, no dissent."),
    ("2010", "CVE-2010-5141 (theft)",  "R-UASF", 0, "⚠ EMERGENCY — anyone could spend anyone's coins. Patched within days."),
    ("2010", "OP_NOP upgrade hooks",   "UA-HF",  0, "Housekeeping on a hobbyist network; universal upgrade."),
    ("2010", "Split script contexts",  "UA-HF",  0, "Shipped alongside the theft fix; unanimous by necessity."),
    ("2010", "CVE-2010-5137/-5139",    "UASF",   0, "⚠ EMERGENCY — the 184-billion-BTC block. Patched within hours; the bad chain reorged away."),
    ("2010", "CVE-2010-5138",          "UASF",   0, "DoS fix. Nobody argues for keeping a crash bug."),
    ("2010", "Multisig >20 invalid",   "UASF",   0, "Closed an unused footgun; nothing depended on it."),
    ("2012", "CVE-2012-1909",          "UASF",   0, "Chain-split bug; unanimous."),
    ("2012", "P2SH  (BIP16)",          "MASF",  55, "First contested DESIGN (vs OP_EVAL) → first time miners were polled."),
    ("2013", "Re-fix 1909  (BIP34)",   "MASF",  75, "A fix, but not urgent → used the new signalling machinery."),
    ("2013", "CVE-2013-3220 (BIP50)",  "R-UASF", 0, "⚠ EMERGENCY — accidental fork, resolved within hours by crisis consensus."),
    ("2013", "Remove tx lock limit",   "UA-HF",  0, "Follow-through on the fork post-mortem; no dissent."),
    ("2014", "21M supply cap (BIP42)", "UASF",   0, "Nobody was for infinite supply. Easiest 'yes' in Bitcoin history."),
    ("2015", "Strict DER  (BIP66)",    "MASF",  75, "Important but not urgent → signalling measured upgrade readiness."),
    ("2015", "CLTV  (BIP65)",          "MASF",  75, "Optional feature → asked miners."),
    ("2016", "CSV  (BIPs 68/112/113)", "MASF",  95, "Optional feature → asked miners."),
    ("2017", "SegWit  (BIPs 141/148)", "UASF",   0, "Miners resisted; the ECONOMY didn't — BIP-148 pressure pushed miner signalling to ~100% anyway."),
    ("2018", "CVE-2018-17144",         "Secret UASF", 0, "⚠ Inflation bug patched quietly in 0.16.3; disclosed after upgrade. Zero dissent."),
    ("2021", "Taproot  (BIPs 341-343)","MASF",  90, "Optional feature → asked miners."),
    ("2026", "BIP-110 data limits",    "UASF",   0, "CONTESTED — BitcoinTalk rejected it near-unanimously; ~3% miner signalling;\nno demonstrated economic majority. The unanimity above is MISSING here."),
]

n = len(LEDGER)
fig, ax = plt.subplots(figsize=(15.5, 13.2))
ax.set_xlim(0, 1); ax.set_ylim(-3.4, n + 2.6); ax.axis("off")

ax.text(0.0, n + 2.25, "Why didn't the old fixes need miners?  Because everyone already agreed.",
        fontsize=17, fontweight="bold", color=INK, va="center")
ax.text(0.0, n + 1.45, "The 0% threshold was never the safety mechanism — unanimity was. Signalling was the tool for the contested-or-optional cases;\nit was skipped only when agreement was total. BIP-110 skips it without the agreement.",
        fontsize=10.5, color=GRAY, va="center")

hy = n + 0.35
for x, t in [(0.0, "YEAR"), (0.055, "CHANGE"), (0.30, "MECH"), (0.385, "MINER VOTE"),
             (0.475, "WHY NO MINER VOTE WAS NEEDED")]:
    ax.text(x, hy, t, fontsize=8.5, color="#5a6270", fontweight="bold", va="center")
ax.plot([0, 1], [hy - 0.42, hy - 0.42], color="#2a2f3b", lw=1)

for i, (yr, chg, mech, thr, why) in enumerate(LEDGER):
    y = n - 1 - i
    is110 = "BIP-110" in chg
    if is110:
        ax.add_patch(FancyBboxPatch((0.0, y - 0.62), 1.0, 1.15,
                     boxstyle="round,pad=0.02", facecolor="#2a1420",
                     edgecolor=MAGENTA, lw=1.4, zorder=1))
    elif i % 2 == 0:
        ax.add_patch(plt.Rectangle((0.0, y - 0.42), 1.0, 0.84,
                     facecolor="#161b24", edgecolor="none", zorder=0))
    c = MAGENTA if is110 else MECH_COLOR[mech]
    ax.text(0.0, y, yr, fontsize=9, color="#5a6270", family="monospace", va="center")
    ax.text(0.055, y, chg, fontsize=9.5, color=INK, va="center",
            fontweight="bold" if is110 else "normal")
    ax.text(0.30, y, mech, fontsize=8.5, color=c, fontweight="bold", va="center")
    ax.text(0.385, y, f"{thr}%", fontsize=9.5, va="center",
            color=TEAL if thr else "#5a6270",
            fontweight="bold" if thr else "normal", family="monospace")
    ax.text(0.475, y, why, fontsize=9, va="center",
            color=MAGENTA if is110 else (AMBER if why.startswith("⚠") else "#aeb6c2"))

ax.plot([0, 1], [-1.7, -1.7], color="#2a2f3b", lw=1)
ax.text(0.0, -2.25,
        "Mechanism labels follow the deployment-history table circulating in the BIP-110 debate; the 'SegWit · UASF · 0%' row is that table's framing —\n"
        "activation in fact recorded ~100% miner signalling under BIP-148 economic pressure. 15 of 21 changes activated at 0%; all 15 were unanimous or emergencies.",
        fontsize=8, color="#5a6270", va="center")
ax.text(0.0, -3.0,
        "Sources: Bitcoin CVE disclosure history · BIP repository (bips.dev) · bitcointalk.org topic 5563694 · blog.lopp.net BIP-110 guide",
        fontsize=8, color="#5a6270", va="center")
ax.text(1.0, -3.0, "bitdevs.magicinternetmath.com · Jul 2026",
        fontsize=8, color="#5a6270", va="center", ha="right")

fig.tight_layout()
out = "btc_consensus_ledger.png"
fig.savefig(out, dpi=140)
print("wrote", out)
