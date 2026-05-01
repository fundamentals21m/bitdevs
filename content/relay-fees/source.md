# Transaction Relay, Fees & Mempool Policy

## Overview

This is the definitive consolidated reference on Bitcoin's transaction relay, fee-bumping, and mempool policy landscape. It synthesizes three source archives:

1. **bitcoindev mailing list** -- 16 major threads (2022-2026) on relay policy, RBF, CPFP, TRUC/P2A, package relay, dust, and related mempool concerns
2. **Bitcoin Optech** -- 15 topic pages covering the technical mechanics, implementation status, newsletter timeline, and cross-references for every major relay/fee concept
3. **BitcoinTalk** -- Community debate threads on OP_RETURN limits, relay policy philosophy, and non-monetary transaction filtering
4. **Bitcoin Transcripts** (btctranscripts.com) -- Conference talks, podcast episodes, and developer discussions covering RBF, package relay, cluster mempool, dust, anchor outputs, and related relay topics
5. **Delving Bitcoin** (delvingbitcoin.org) -- Deep technical discussion threads on cluster mempool, V3/TRUC policy, ephemeral anchors, RBF, and dust management

The dominant tension across all sources: how to balance relay DoS protection, miner incentive alignment, L2 protocol security, and user freedom -- with no single policy satisfying all stakeholders.

---

## Topics

### Replace-by-Fee (RBF)

**Optech:** https://bitcoinops.org/en/topics/replace-by-fee/ | **BIP:** 125 | **Status:** Full-RBF only (setting removed in Core)

**Definition:** Replace-By-Fee (RBF) is a node policy that allows an unconfirmed transaction in a mempool to be replaced with a different transaction that spends at least one of the same inputs and which pays a higher transaction fee.

**Key concepts:**
- **Opt-in RBF (BIP125):** Implemented in Bitcoin Core 0.12.0. Creators signal willingness for replacement via nSequence. Replacement must pay both higher feerate (BTC/vbyte) AND higher absolute fee (total BTC).
- **Full-RBF:** Permits any transaction replacement regardless of signaling. Bitcoin Core #30493 enabled full-RBF by default (2024); Core #30592 subsequently removed the `mempoolfullrbf` setting entirely.
- **Transaction pinning vulnerability:** The dual requirement (higher feerate AND absolute fee) creates vulnerability to pinning attacks in multiparty transactions.
- **Package RBF:** Bitcoin Core #28984 added limited package replace-by-fee support; #29242 laid further groundwork.
- **Replace-by-Fee-Rate (RBFR):** Peter Todd's proposal to use feerate as the sole replacement criterion, limiting possible fee-rate deltas to reduce free-relay attack cycles.

**Key developments (Optech newsletter timeline):**
- 2018: Year-in-review opt-in RBF statistics
- 2019: "RBF in the Wild" survey, Core #16171 (removed `mempoolreplacement` config), LND #3140 RBF support, compatibility matrix
- 2020: Sparrow wallet RBF support, C-Lightning #3870 (scorched earth penalties), Core #16373 (bumpfee PSBT)
- 2021: BIP125 implementation discrepancy (CVE-2021-31876), package mempool acceptance/RBF rules, Trezor BIP125 default
- 2022: `mempoolfullrbf` option debates, V3 transaction relay proposals, Core #25610 (default RBF for RPCs)
- 2023: Cluster mempool RBF discussions, HTLC replacement cycling vulnerability, full-RBF default enabling proposal
- 2024: Core #30592 (removed `mempoolfullrbf` setting), Core #30493 (full-RBF default), Core #28984 (package RBF), Core #29242 (package RBF groundwork), replace-by-feerate proposal, V3 transaction RBF rules, RBF rule #3 discussion, cluster mempool RBF analysis, BitGo RBF support, full-RBF compact block reconstruction improvements
- 2025: LND #8453 (cooperative close RBF flow), LND sweeper subsystem updates for dynamic feerate adjustment
- 2026: LDK #4427 (RBF for unlocked splice funding transactions)

**Bitcoin Transcripts:**
- [Replace by Fee Bug](https://btctranscripts.com/bitcoin-explained/replace-by-fee-bug) -- Bitcoin Explained
- [Replace by Fee (RBF)](https://btctranscripts.com/bitcoin-explained/replace-by-fee-rbf) -- Bitcoin Explained
- [Teach the Controversy: mempoolfullrbf](https://btctranscripts.com/bitcoinplusplus/onchain-privacy/teach-the-controversy-mempoolfullrbf) -- Bitcoin++

**Mailing list debates:**

- **"A 'Free' Relay Attack Taking Advantage of The Lack of Full-RBF In Core"** (July-August 2024, 42+ messages)
  - Source: `https://gnusha.org/pi/bitcoindev/Zpk7EYgmlgPP3Y9D@petertodd.org/`
  - Peter Todd disclosed a vulnerability enabling cheap bandwidth consumption by exploiting the gap between Core's minimum relay fee (1 sat/vB) and miners' actual economic threshold (~4 sat/vB). The attack broadcasts a small, low-fee transaction without RBF signaling, then exploits full-RBF double-spends and large low-fee descendants to waste relay bandwidth.
  - **Peter Todd:** "Broadcasting B transactions at 1sat/vB, 2sat/vB, and 3sat/vB would have almost zero cost as the probability of those transactions getting mined is nearly zero."
  - **Murch:** "Bitcoin Core should match its default setting for `mempoolfullrbf` to the behavior of miners, and there appears to be palpable evidence that a supermajority of the hashrate has enabled `mempoolfullrbf`."
  - **David A. Harding:** Questioned practical cost -- estimated ~$37K/day for meaningful disruption.
  - **Antoine Riard:** Concerned about disclosure timeline (only 4 days); advocated for "a minimal 2-weeks delay."

- **"A Free-Relay Attack Exploiting RBF Rule #6"** (March 2024, 2+ messages)
  - Source: `https://gnusha.org/pi/bitcoindev/Zfg%2F6IZyA%2FiInyMx@petertodd.org/`
  - Todd described a path-dependency vulnerability in RBF Rule #6 (replacement transactions must have higher fee-rates than *all* conflicting transactions). Creates two conflicting transactions -- one large/low-feerate/high-absolute-fee and one small/high-feerate/low-absolute-fee -- splitting the mempool depending on reception order.
  - **Peter Todd:** Replace-by-Fee-Rate (RBFR) is the primary mitigation.

- **"[Opt-in Full-RBF] Zero-Conf Apps in Immediate Danger"** (October 2022 - May 2025, 115+ messages)
  - Source: `https://gnusha.org/pi/bitcoindev/CAKiPDnTPyduCm2Db0v51m_hbCSGbZcUcCwg9=hwJGKeiFeTWBg@mail.gmail.com/`
  - The definitive debate on full-RBF's impact on the Bitcoin payment ecosystem. See the **Full-RBF Saga** section below.

---

### TRUC / V3 Transaction Relay

**Optech:** https://bitcoinops.org/en/topics/version-3-transaction-relay/ | **BIP:** 431 | **Status:** Production-ready (Core #29496, 2024)

**Definition:** Version 3 transaction relay allows transactions to opt-in to a modified set of transaction relay policies designed to prevent pinning attacks. Combined with package relay, it enables dynamic fee rates for Lightning Network onchain transactions. Also known as "Topologically Restricted Until Confirmation (TRUC)."

**Key concepts:**
- V3/TRUC is a superset of standard transaction policy -- all existing rules apply, plus additional restrictions on topology (limited descendant count/size).
- Addresses BIP125 rule 3 transaction pinning attacks by constraining the transaction graph.
- Enables potential removal of CPFP carve-out mechanism.
- Foundation for ephemeral anchors.
- Includes kindred replace-by-fee (sibling eviction) for v3 child transactions.

**Key developments (Optech newsletter timeline):**
- 2022: Original proposal announcement, ephemeral anchors implementation, incentive compatibility analysis, LN-penalty relay policies
- 2023: Replacement cycle attacks vulnerability, LN developer relay policy discussions, coinjoin pinning prevention
- 2024: Rust Bitcoin #3450 (TRUC support), LN developer discussion on v3 commitments, wallet integration guide, criticism of TRUC vs replace-by-feerate, Core #29496 (standardization), BIPs #1541 (official BIP431), Core #29242 (package RBF groundwork), post-cluster mempool enhancement ideas, Core #28948 (initial support), kindred RBF proposal, LN changes for v3 + ephemeral anchors, CPFP carve-out replacement discussion, pinning cost analysis
- 2025: Core #32896 (RPC extensions for TRUC)

**Mailing list debates:**

- **"RBFR Makes the CPFP Carve-Out Obsolete with Cluster Mempool"** (July 2024)
  - Source: `https://gnusha.org/pi/bitcoindev/Zp5GW%2FyHzPB8wyjU@petertodd.org/`
  - Peter Todd contended that RBFR + cluster mempool makes the CPFP carve-out obsolete *without* requiring Lightning Network node upgrades, whereas TRUC would require thousands of LN nodes to close and reopen channels.
  - **Peter Todd:** "We don't have to wait for existing Lightning users to upgrade and open new channels. Indeed, we even fix existing pinning problems for existing Lightning implementations."
  - **David A. Harding:** Countered that the bandwidth costs Todd cites are quite low compared to existing DoS vectors.

- **"TRUC and P2A for CTV Fee Management"** (December 2024, 3 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/5565b149-48b7-4823-9363-89cfd70ecf09n@googlegroups.com/`
  - stutxo (Stuart Morley) demonstrated using TRUC + P2A to solve CTV's fee estimation problem with working signet examples: (1) create a CTV spend with zero fees, (2) include a small P2A output (240 sats), (3) use CPFP on the anchor to dynamically adjust fees.
  - **stutxo:** "Coins may remain vaulted for long periods of time, the unvault process is sensitive to changes in the fee market... we cannot use RBF to dynamically adjust feerate."

- **"Demonstrating Pinning Attacks under Real-World Conditions"** (August-October 2024, 6 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/a647a2e2-2742-4b0e-ae84-6f84b018136fn@googlegroups.com/`
  - Antoine Riard proposed public LN nodes on mainnet that researchers could freely attack to demonstrate pinning under real conditions.
  - **Antoine Riard:** "There's no LN software using TRUC, very few relay nodes are using it...and no miners are using it."

**The TRUC vs. RBFR debate:**
- **TRUC/V3 camp** (Gloria Zhao, Core developers): Restrict transaction topology to prevent pinning; requires protocol upgrades.
- **RBFR camp** (Peter Todd): Use fee-rate as the universal replacement criterion; fixes pinning generally without requiring upgrades.
- Both approaches have trade-offs. TRUC is more targeted but requires ecosystem-wide adoption; RBFR is more general but introduces new free-relay surfaces.

---

### Package Relay

**Optech:** https://bitcoinops.org/en/topics/package-relay/ | **BIP:** 331 | **Status:** 1p1c deployed; full ancestor relay under development

**Definition:** Package relay allows relay nodes to send and receive packages of related transactions evaluated on the feerate of the overall package rather than individually.

**Key concepts:**
- Without package relay, CPFP fee-bumping fails when parent transactions fall below the minimum feerate threshold -- nodes reject the parent and never see the fee-bumping child.
- Mempool minimum feerate fluctuates, making previously bumpable transactions unbumpable -- critical security risk for Lightning and time-sensitive contracts.
- Primary obstacle: preventing denial-of-service attacks when adding package relay to the P2P protocol.
- **1p1c (one-parent-one-child):** The initial deployment strategy. Bitcoin Core #28970 added 1p1c without P2P protocol changes (2024). Core #33892 permits 1p1c parents below `-minrelaytxfee` (2026).

**Key developments (Optech newsletter timeline):**
- 2018: CPFP carve-out discussion with package relay note
- 2019: Core #16400 (anticipatory refactoring)
- 2020: LN attack solutions discussion, Core #19569 (orphan parent fetching), BIP339 (wtxid announcements)
- 2021: Package mempool acceptance rules proposal, Core #21800 (ancestor/descendant limits), Core #20833 (testmempoolaccept)
- 2022: Core #24836 (submitpackage regtest RPC), BIP proposal, Core #22674 (package validation)
- 2023: Core #27609 (submitpackage RPC), LN developer relay policy discussions
- 2024: Core #28984 (package RBF), Core #30000 (orphan wtxid indexing), Core #28970 (1p1c package relay), BIP331 assignment, Core #29242 (RBF groundwork)
- 2025: Core #31829 (orphan relay DoS limits), Eclair #2963 (1p1c implementation), Core #31397 (orphan resolution improvements)
- 2026: Core #33892 (1p1c parents below minrelaytxfee)

**Bitcoin Transcripts:**
- [Package Relay (2022)](https://btctranscripts.com/bitcoin-core-dev-tech/2022-10/2022-10-11-package-relay) -- Bitcoin Core Dev Tech
- [Package Relay Primer (2023)](https://btctranscripts.com/bitcoin-core-dev-tech/2023-04/2023-04-25-package-relay-primer) -- Bitcoin Core Dev Tech
- [Package Relay Planning (2023)](https://btctranscripts.com/bitcoin-core-dev-tech/2023-09/package-relay-planning) -- Bitcoin Core Dev Tech
- [Package Relay (2025)](https://btctranscripts.com/bitcoin-core-dev-tech/2025-10/package-relay) -- Bitcoin Core Dev Tech
- [Package Relay](https://btctranscripts.com/chaincode-podcast/package-relay) -- Chaincode Podcast

**Mailing list:**

- **"Proposal to Upgrade the Transaction Relay Protocol"** (September 2024, 3 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/3c384b8e-fc91-4c30-95de-6856721e3318n@googlegroups.com/`
  - Antoine Riard proposed a new node service bit to upgrade Bitcoin's relay protocol with explicit versioning, enabling nodes to negotiate relay policy capabilities.

---

### Ephemeral Anchors / Pay-to-Anchor (P2A)

**Optech:** https://bitcoinops.org/en/topics/ephemeral-anchors/ | **Status:** Production-ready (Core 28.0)

**Definition:** Ephemeral anchors allow some transactions to be relayed even if they don't pay any transaction fee, provided they're relayed as part of a package containing a child transaction which pays sufficient fees for the entire package.

**Key concepts:**
- Zero-fee transactions with zero-value outputs paying `OP_TRUE` are accepted in relay packages with fee-paying children.
- Anyone on the network can spend the `OP_TRUE` output, enabling fee sponsorship without consensus changes.
- **Pay-to-Anchor (P2A):** A standard output type (`OP_1 <4e73>`) adopted as the canonical form. Core #30352 introduced P2A as standard (2024). Core #30239 standardized ephemeral dust outputs.
- Designed for contract protocols (especially Lightning) where transactions are signed long before broadcast.
- Replaces the two-anchor-output approach from earlier LN anchor output designs.
- **Known vulnerability:** Replacement cycling attacks can target ephemeral anchor spends (see Replacement Cycling section).

**Key developments (Optech newsletter timeline):**
- 2022: Original proposal (October), ephemeral anchors implementation (December), v3 relay rules for CPFP fee bumping
- 2023: Non-malleable txids for ephemeral anchor spends, Bitcoin Inquisition #23 (partial support), comparison to SIGHASH_GROUP
- 2024: Core #30239 (ephemeral dust standardized), Core #30352 (P2A standard output), LN developer discussion on P2A for v3 commitments, replacement cycling attack documentation, LN changes for v3 + ephemeral anchors, cluster mempool/CPFP carve-out replacement, MEV considerations for non-zero ephemeral anchors
- 2025: Rust Bitcoin #4111 (P2A support), LN ephemeral anchor script tradeoffs

**Mailing list debates:**

- **"Keyless Anchors Are Vulnerable to Replacement Cycling Attacks"** (August 2024, 3 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/ZqyQtNEOZVgTRw2N@petertodd.org/`
  - Peter Todd demonstrated how keyless ephemeral anchors are vulnerable to replacement cycling. The attack: Mallory broadcasts a competing spend of Alice's anchor at higher fees, then replaces it with a transaction that doesn't spend the anchor at all, cycling Alice's parent transaction out of mempools.
  - **Peter Todd:** "Assuming Mallory needed to mine B3 anyway, the only cost to this attack is the small chance that B2 will in fact be mined." Proposed rebroadcasting as countermeasure.
  - **Keagan McClelland:** Warned rebroadcasting could itself become a DoS vector.
  - **Antoine Riard:** Confirmed vulnerability; noted attackers could "maliciously batch B3 to replace a N number of keyless spending B2 transactions at the same time."

- **"TRUC and P2A for CTV Fee Management"** (December 2024, 3 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/5565b149-48b7-4823-9363-89cfd70ecf09n@googlegroups.com/`
  - Working signet demonstration of the TRUC+P2A+CPFP pattern for covenant-based fee management. See TRUC section above.

**Tension:** P2A is the best available tool for covenant fee management, but it has known attack surfaces via replacement cycling.

---

### Cluster Mempool

**Optech:** https://bitcoinops.org/en/topics/cluster-mempool/ | **Status:** Under active development; not yet default

**Definition:** Cluster mempool associates each unconfirmed transaction with related transactions, creating clusters containing feerate-sorted chunks. The goal: enable reasoning about the effect of transactions on blocks a miner would create.

**Key concepts:**
- **Core problem:** Current eviction uses descendant-feerate removal while mining uses ancestor-feerate selection -- these aren't opposite operations, creating suboptimal results.
- **Solution:** Precompute transaction groupings ("chunks") included simultaneously during block building. Limit cluster sizes to bound recomputation. "Optimal chunks never cross cluster boundaries."
- **Implementation components:** (1) Policy rule limiting cluster size (replaces ancestor/descendant limits), (2) precomputed chunk feerates as scores, (3) application to block building, eviction, relay, RBF, package relay, fee estimation.
- Incompatible with CPFP carve-out -- necessitates replacement by v3/TRUC relay rules.

**Key developments (Optech newsletter timeline):**
- 2023: Multiple cluster mempool discussions, LN developer relay policy discussions, blog post on mempool redesign proposals
- 2024: #31122 (computing mempool change effects), #30286 (candidate search optimization), #30285 (two key linearization algorithms), #30126 (cluster linearization function), discussions on block building optimization, CPFP carve-out interactions, v3 relay integration, fee estimation
- 2025: #31553 (block reorg handling), relay censorship resistance via top mempool set reconciliation, linearization technique comparisons
- 2026: #34616 (spanning-forest linearization cost model), #32545 (spanning-forest linearization algorithm)

**Bitcoin Transcripts:**
- [Cluster Mempool (2025)](https://btctranscripts.com/bitcoin-core-dev-tech/2025-10/cluster-mempool) -- Bitcoin Core Dev Tech
- [Cluster Mempool Explained and How Bitcoin Fees Actually Work](https://btctranscripts.com/bitcoin-magazine/cluster-mempool-explained-and-how-bitcoin-fees-actually-work-wbitcoin-core-dev) -- Bitcoin Magazine
- [Cluster Mempool by Murch](https://btctranscripts.com/tabconf/2024/cluster-mempool-by-murch) -- TABConf 2024

---

### Child Pays For Parent (CPFP)

**Optech:** https://bitcoinops.org/en/topics/cpfp/ | **Status:** Established and widely supported

**Definition:** CPFP is a fee bumping technique where a user spends an output from a low-feerate unconfirmed transaction in a child transaction with a high feerate to encourage miners to include both transactions in a block.

**Key concepts:**
- Exploits Bitcoin's consensus requirement that parent transactions must appear before child transactions in the blockchain.
- Primary implementation: Bitcoin Core #7600.
- Works via mempool and mining transaction selection policies ("ancestor feerate mining").
- Foundation for anchor outputs and ephemeral anchors in Lightning.

**Key developments (Optech newsletter timeline):**
- 2018: CPFP carve-out proposal, LN fee bumping simplification
- 2019: Ancestor relay refactoring, LND #3140 sweep support
- 2020: Copay incoming transaction support
- 2021: Package mempool rules, block template improvements, Sparrow 1.4.0 support, Core #21359
- 2022: LN alternatives, RBF integration, package relay proposals, Core #24152, BTCPay 1.4.5 support
- 2023: CPFP with non-malleable txids; best practices for multiple CPFP fee bumps

**CPFP Carve-Out:**
- **Optech:** https://bitcoinops.org/en/topics/cpfp-carve-out/
- Allows a single transaction to moderately exceed the node's maximum package size and depth limits if it has only one unconfirmed ancestor. Enables two-party contract protocols (Lightning) to prevent transaction pinning.
- Only effective for two-party protocols -- does not scale to multiparty contracts.
- Being superseded by v3/TRUC relay rules due to incompatibility with cluster mempool.
- Deployed in Bitcoin Core since 0.19 (2019). Initial proposal December 2018.

---

### Transaction Pinning

**Optech:** https://bitcoinops.org/en/topics/transaction-pinning/ | **Status:** Active area of mitigation

**Definition:** Transaction pinning is a method for making fee bumping prohibitively expensive by abusing node protections against attacks that can waste bandwidth, CPU, and memory.

**Key concepts:**
- **BIP125 Rule #3 exploitation:** Replacement transactions must pay higher absolute fees than replaced transactions plus all children. Attackers attach large, low-feerate child transactions to force substantial costs for honest fee bumps.
- **Package size exploitation:** CPFP becomes blocked when transactions exceed 101,000 vbytes of descendants or have 25+ ancestors/descendants.
- A fundamental challenge for any multiparty protocol using presigned transactions.

**Mitigations:**
- Deployed: CPFP carve-out (two-party only)
- Emerging: v3/TRUC transaction relay, ephemeral anchors, OP_EXPIRE opcode
- Proposed: Replace-by-feerate

**Key developments (Optech newsletter timeline):**
- 2018: Eltoo reliability concerns, foundational pinning definitions
- 2019: BIP125 condition override proposals
- 2020: BOLT5 updates preventing pinning, fee sponsorship proposal, coinswap vulnerabilities, eltoo attack discussions
- 2021: CVE-2021-31876 reducing attack costs
- 2022: Ephemeral anchors proposals, V3 relay proposals, descendant limit signaling
- 2023: Replacement cycling attacks against HTLCs, OP_EXPIRE proposal, V3 for coinjoin pinning prevention, 500x fee multiplication scenario
- 2024: Weak blocks proposal, replace-by-feerate proposal, V3 relay pinning cost analysis
- 2025: LND sweeper improvements for pinning resistance; LDK #3340 batching claims with pinnable outputs

**Mailing list:**

- **"Demonstrating Pinning Attacks under Real-World Conditions"** (August-October 2024, 6 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/a647a2e2-2742-4b0e-ae84-6f84b018136fn@googlegroups.com/`
  - Riard proposed establishing public LN nodes on mainnet for researchers to freely attack. Highlights the gap between theoretical attacks and actual demonstrations.

---

### Replacement Cycling

**Optech:** https://bitcoinops.org/en/topics/replacement-cycling/ | **Status:** Mitigations deployed; no complete solution

**Definition:** Replacement cycling is an attack against CPFP fee bumps and transactions using SIGHASH_SINGLE that allows an attacker to remove an unconfirmed transaction from mempools without leaving an alternative in its place.

**Key concepts:**
- **Attack mechanics:** (1) Attacker replaces counterparty's child transaction with their own higher-fee alternative, (2) attacker replaces their own child with an unrelated transaction, (3) result: mempool contains no transaction from the original protocol. Cycle repeats as victim rebroadcasts.
- Especially dangerous in Lightning: if an attacker prevents HTLC resolution within required timeframes, they can steal funds.
- Also affects Pay-to-Anchor (P2A) ephemeral anchor spends.
- Full disclosure published October 2023 via Linux Foundation mailing list (Antoine Riard).

**Mitigations deployed:** frequent rebroadcasting, longer timeouts, increased CLTV expiry delta values, LND sweeper improvements.

**Key developments (Optech newsletter timeline):**
- 2023 (October 25): Original vulnerability disclosure against HTLCs
- 2024 (August 9): Replacement cycle attack against pay-to-anchor
- 2025 (January 10): Comparison to repeatedly broadcasting old states in LN-Symmetry
- 2025 (January 31): Variant benefiting exploitative miners
- 2025 (March 21): Updated LND sweeper subsystem for replacement cycling resistance

**Mailing list:**

- **"Keyless Anchors Are Vulnerable to Replacement Cycling Attacks"** (August 2024, 3 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/ZqyQtNEOZVgTRw2N@petertodd.org/`
  - See Ephemeral Anchors section above for full details.

---

### Dust / Uneconomical Outputs

**Optech:** https://bitcoinops.org/en/topics/uneconomical-outputs/ | **Status:** Active development; ephemeral dust exception standardized

**Definition:** Uneconomical outputs are transaction outputs worth less than the fees to spend them. Nodes prevent such outputs through enforcement of a "dust limit" to avoid enlarging the UTXO set unnecessarily.

**Key concepts:**
- **Dust limit:** A threshold value below which Bitcoin Core refuses to relay or mine transactions.
- **P2TR dust amount:** Documented in Core #22863.
- **HTLC exposure:** Lightning limits maximum exposure to uneconomical HTLCs (BOLTs #894, #919).
- **Ephemeral dust:** Exception allowing zero-value outputs in transaction packages (foundation for ephemeral anchors).

**Key developments (Optech newsletter timeline):**
- 2019: How was 546 sat dust limit determined? How does LN handle dust?
- 2020: LND #3809 (force BumpFee for uneconomical UTXOs)
- 2021: Discussion removing dust limit for specific cases, Core #22863 (P2TR dust amount), BOLTs #894, Rust-Lightning #1009
- 2022: Allowing uneconomical outputs in packages (ephemeral dust), BDK #689, removing uneconomical outputs from UTXO set
- 2023: BOLTs #919 (limit max exposure to uneconomical HTLCs)
- 2024: PR Review Club on ephemeral anchor dust exemption, LDK #3268
- 2025: Proposal for removing uneconomical outputs from UTXO set based on value/time
- 2026: BOLTs #1301 (higher dust_limit for anchor channels)

**Bitcoin Transcripts:**
- [Analysis of Dust in UTXO-Based Cryptocurrencies](https://btctranscripts.com/scalingbitcoin/tokyo-2018/analysis-of-dust-in-utxo-based-cryptocurrencies) -- Scaling Bitcoin Tokyo 2018
- [Dustin Trammell](https://btctranscripts.com/stephan-livera-podcast/2021-10-24-dustin-trammell) -- Stephan Livera Podcast

**Mailing list -- Three Related Dust UTXO Threads:**

- **"[BIP Draft] Dust UTXO Disposal Protocol"** (March-April 2026, 6 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/3b3328b8-bba4-4858-b53a-0e9b631044ffn@googlegroups.com/`
  - Standardized protocol for disposing of dust UTXOs by spending them to OP_RETURN outputs. All inputs use SIGHASH_ALL | SIGHASH_ANYONECANPAY (0x81) enabling third-party batching. RBF signaling required. Privacy-first: never spend dust from different addresses in the same transaction.
  - **Murch:** Supportive; suggested mandatory "ash" OP_RETURN format for consistent aggregation; noted feerate policy changes backported to Core 29.1 and 28.3.

- **"Draft BIP: DustSweep -- Policy-Only UTXO Dust Compaction"** (December 2025, 7 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/b47aa182-bca7-44d7-bed1-f3cc2df30ef5n@googlegroups.com/`
  - Policy-only mechanism: minimum 5 inputs, one output, no metadata, flat 1 sat/input fee. Uses a separate sub-mempool accepted only when standard mempool is under 50% capacity.
  - **Murch:** Skeptical. Only 3 months of organically non-full blocks in 32 months; doubted miners would allocate blockspace "below market value."

- **"Reducing RAM Requirements with Dynamic Dust"** (December 2025, 5 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/Q4RLVZW6OK88aVcalvUK7KJJIKOXckKhB7a5zTN7LTxA-jzal3587k4yUiIMjcIBoqLI0eK4uQLZtjJGsbj1R8zsfaMDM-RGSw2V9KI6AAw=@proton.me/`
  - PID feedback system updating dust floor every difficulty epoch. UTXOs below the floor become unspendable after 4-12 month grace period. Soft fork required.
  - **Eric Voskuil:** Raised concerns about economic implications of making UTXOs unspendable.

**Assessment:** Three different approaches (voluntary disposal, policy-only compaction, consensus-level dynamic dust), none gaining consensus. The problem persists because any solution either requires voluntary participation, miner cooperation, or consensus changes.

---

### Free Relay

**Optech:** https://bitcoinops.org/en/topics/free-relay/ | **Status:** Eliminated through fee-based policies; ongoing vigilance required

**Definition:** Free relay was a policy on early Bitcoin full nodes to allow some unconfirmed transactions to be relayed without paying transaction fees.

**Key concepts:**
- Creates a denial-of-service vulnerability: data sent to one node causes ~50,000 nodes to consume amplified bandwidth (~50,000x the original data).
- Modern prevention: Bitcoin Core enforces a minimum fee for relayed transactions. Replacements must pay at least 1 sat/vbyte more than replaced transactions plus follow additional rules.
- Free relay remains a concern in relay policy design -- any new policy must be evaluated for free relay implications.
- **The binding constraint:** Almost every relay policy debate ultimately returns to free relay. Todd's RBF attacks, the dust relay debates, and DustSweep skepticism all center on this constraint.

**Key developments (Optech newsletter timeline):**
- 2024 (January 31): Node operator goals regarding maximizing miner revenue without permitting free relay
- 2024 (February 7): Concern that replace-by-feerate could enable free relay
- 2024 (March 27): Disclosure of free relay attack against Bitcoin Core and other nodes
- 2024 (July 26): Free relay discussion related to replace-by-feerate proposals; disclosure of free relay attack exploiting RBF policy differences

---

### Default Relay Fees

**Optech:** https://bitcoinops.org/en/topics/default-minimum-transaction-relay-feerates/ | **Status:** Reduced to 0.1 sat/vbyte (Core #33106, 2025)

**Definition:** Default minimum transaction relay feerates are the policy implemented by nodes for ignoring individual unconfirmed transactions whose feerate is below a certain amount.

**Key concepts:**
- Node-level policy mechanism for filtering unconfirmed transactions.
- The minimum relay fee serves as the primary defense against free relay.
- Configurable per-node via `-minrelaytxfee` setting.
- Historically stable at 1 sat/vbyte for years.
- Bitcoin Core #33106 lowered the default from 1 sat/vbyte to 0.1 sat/vbyte (2025) -- a significant policy change.
- Interacts with dust limit calculations (dust threshold is derived from relay fee).

**Key developments (Optech newsletter timeline):**
- 2018: Core #13987 (peer minimum feerate in `getpeerinfo`), discussion on lowering minimum relay fee
- 2019: Core #16507 (rounding issue fix)
- 2022: Discussion about lowering the minimum relay feerate
- 2025: Core #33106 (fee reduction to 0.1 sat/vbyte), continued discussion (August 8), renewed discussion (February 7)

**Mailing list:**

- **"Call for Reconfiguration of Nodes to Relay Below 1 sat/vbyte"** (January-February 2025, 5 messages)
  - Source: `https://gnusha.org/pi/bitcoindev/CAMHHROxVo_7ZRFy+nq_2YzyeYNO1ijR_r7d89bmBWv4f4wb9=g@mail.gmail.com/`
  - Greg Tonoski called on node operators to lower `minrelaytxfee` from the 2013-era default of 1 sat/vB, noting "in 2013, 1000 sats were priced at $0.01, today it is about 100 times more." Proposed setting it to 0.001 sat/vB.
  - **Murch:** Strongly opposed setting `incrementalrelayfee` to zero: "A malicious actor could trivially exploit this setting by cycling two conflicting transactions...to waste bandwidth and CPU cycles." Key quote: "Unfortunately, not knowing about an exploit falls short of proving something secure."
  - **Result:** Core #33106 (2025) eventually reduced the default to 0.1 sat/vbyte -- a compromise between the historical 1 sat/vB and Tonoski's proposed 0.001 sat/vB.

---

### Anchor Outputs (Legacy LN Anchors)

**Optech:** https://bitcoinops.org/en/topics/anchor-outputs/ | **Status:** Standard; being evolved toward ephemeral anchors

**Definition:** Anchor outputs are special outputs in LN commitment transactions that are designed to allow the transaction to be fee bumped. They solve the problem that commitment transactions signed long before broadcast may have inadequate or excessive fees.

**Key concepts:**
- Two outputs added to each commitment transaction (one per LN party).
- All other outputs encumbered by `1 OP_CHECKSEQUENCEVERIFY` preventing spending for at least one block.
- Enables CPFP fee bumping while avoiding pinning via the CPFP carve-out rule.
- **Zero-fee anchors:** BOLTs #824 variant where HTLC outputs pay no fees, relying entirely on CPFP via anchors.
- Being superseded by ephemeral anchors (P2A): simpler (one output, anyone can spend, zero-fee parent).

**Bitcoin Transcripts:**
- [SIGHASH_ANYPREVOUT, Ephemeral Anchors, and LN-Symmetry (eltoo)](https://btctranscripts.com/chaincode-podcast/sighash-anyprevout-ephemeral-anchors-and-ln-symmetry-eltoo) -- Chaincode Podcast

---

### Kindred Replace-by-Fee (Sibling Eviction)

**Optech:** https://bitcoinops.org/en/topics/kindred-replace-by-fee/ | **Status:** Implemented (Core 28.0)

**Definition:** Kindred RBF allows a transaction to replace a related transaction in the mempool even without a direct conflict between the two. The primary form is sibling eviction: one child of an unconfirmed parent can replace a different child.

**Key concepts:**
- Designed for v3/TRUC transactions, which limit each unconfirmed parent to one child.
- Enables flexible fee bumping with ephemeral anchors -- a new child can replace a previous fee-bump child.
- Bitcoin Core #29306 added sibling eviction for v3 transaction children (March 2024).

---

### Fee Sourcing (Endogenous vs. Exogenous)

**Optech:** https://bitcoinops.org/en/topics/fee-sourcing/

**Definition:** Fee sourcing refers to decisions about what sources of funds are used for paying transaction fees in committed (presigned) transactions.

**Key concepts:**
- **Endogenous fees:** Part of the transaction itself; harder to build into protocols but result in smaller transactions and avoid miner centralization pressure.
- **Exogenous fees:** Don't need to be paid for the transaction to be valid; relatively easy to design using sighash flags and DAG topology (e.g., anchor-style LN commitments using CPFP).
- **Exogenous fee downsides:** Require independent UTXO access, add onchain data, create incentive for out-of-band payments (risking mining centralization).

---

### OP_RETURN / Non-Monetary Relay Policy

**BitcoinTalk threads:**

- **"Removing OP_RETURN Limits Seems Like a Huge Mistake"** (April 2025, 341+ replies)
  - URL: https://bitcointalk.org/index.php?topic=5539943.0
  - Debate over Bitcoin Core PR #32359 (removing 80-byte OP_RETURN size limit).
  - **gmaxwell:** The 80-byte limit is actively harmful because it pushes data embedders toward *worse* methods (fake P2WSH outputs that permanently pollute the UTXO set). OP_RETURN data is "completely prunable and pruned." Overly restrictive relay rules create "serious collateral damage" by concentrating mining power.
  - **d5000:** Removing limits is *anti-centralization*: restrictive standardness settings give large pools additional income from non-standard transaction fees that small miners can't access.
  - **pooya87:** Historical evidence shows limits *work* -- most spam respects the 80-byte boundary. Removal repeats failed strategies. "Like going to emergency room for appendicitis but they remove your kidney instead."
  - **takuma sato:** "The point of Bitcoin is to move money from A to B, everything else is bloat."

- **"Why Bitcoin 30 Will Probably Not Lead to More Spam in the Blockchain"** (September 2025, 20+ replies)
  - URL: https://bitcointalk.org/index.php?topic=5559215.0
  - d5000's "Three Doors" analysis: Door 1 (fake public keys) = most harmful/permanent UTXOs; Door 2 (Taproot witness) = second most harmful; Door 3 (OP_RETURN) = least harmful/prunable. Opening Door 3 wider encourages spammers toward the least destructive method.

---

### User-Defined Relay Policy

**Mailing list:**

- **"[BIP Proposal] Mempool Validation and Relay Policies via User-Defined Scripts"** (September-November 2025, 28+ messages)
  - Source: `https://gnusha.org/pi/bitcoindev/cbdab6fa-93bc-44c9-80f0-6c68c6554f56n@googlegroups.com/`
  - BIP #1985: Allow individual node operators to define custom mempool validation and relay policies via scripts (reference implementation using QuickJS).
  - **Greg Maxwell:** Opposed transaction filtering infrastructure: "The effect of censorship is basically to require people to learn how to be money launderers to freely transact, and those who don't suffer." Bitcoin should adopt "the position that other people's transactions aren't our business, even if they're stupid or drive fees up."
  - **Luke Dashjr:** Argued node operators already have the right to configure relay policy; questioned what the BIP adds.

---

### Standardness Rules and Relay Protocol

**Mailing list:**

- **"Make Pathological Transactions Non-Standard"** (July-November 2025, 8+ messages)
  - Source: `https://gnusha.org/pi/bitcoindev/49dyqqkf5NqGlGdinp6SELIoxzE_ONh3UIj6-EB8S804Id5yROq-b1uGK8DUru66eIlWuhb5R3nhRRutwuYjemiuOOBS2FQ4KWDnEh0wLuA=@protonmail.com/`
  - Antoine Poinsot proposed making transactions with >2,500 legacy signature operations non-standard as prerequisite for BIP54 activation. Without this, activation would create "a major DoS vector against unupgraded miners."
  - Demonstrates the recurring pattern: relay/standardness changes prepare the ground for consensus changes.

---

## The Full-RBF Saga

The transition from opt-in to full RBF is one of the most consequential and contentious relay policy changes in Bitcoin's history. This narrative draws from all three source archives.

### Phase 1: The Opt-in Era (2016-2022)

BIP125 (opt-in RBF) was implemented in Bitcoin Core 0.12.0 (2016). Transaction creators signaled willingness for replacement via nSequence. This created a dual-tier mempool: some transactions replaceable, others not. Zero-confirmation payment applications (merchants accepting unconfirmed payments) relied on the absence of RBF signaling as a weak security signal.

### Phase 2: The Zero-Conf Panic (October 2022)

**Thread:** `https://gnusha.org/pi/bitcoindev/CAKiPDnTPyduCm2Db0v51m_hbCSGbZcUcCwg9=hwJGKeiFeTWBg@mail.gmail.com/` (115+ messages through May 2025)

Dario Sneidermanis (Muun wallet) sounded the alarm when Bitcoin Core added the `mempoolfullrbf` option. His argument: once *any* application deployed full-RBF capability, all zero-conf receivers would need to assume any incoming transaction could be replaced. "The security model of zero-conf applications goes from susceptible to attacks from miners to anyone can perform an attack, with an easy-to-use interface."

**Key voices in the debate:**
- **Dario Sneidermanis (Muun):** Requested delaying deployment in favor of opt-out with a block-height lock.
- **Sergej Kotliar (Bitrefill):** Provided real-world merchant perspective on zero-conf risk assessment.
- **Peter Todd:** Argued zero-conf was never secure; businesses relying on it were accepting known risks.
- **Pieter Wuille:** Provided nuanced technical analysis of mempool policy's relationship to mining behavior.
- **David A. Harding:** Offered detailed risk landscape analysis.

### Phase 3: The Vulnerability Disclosure (July 2024)

Peter Todd disclosed a free-relay attack exploiting the gap between Bitcoin Core's minimum relay fee and miners' actual economic threshold. The attack specifically exploited the difference between opt-in and full-RBF behavior across the network. Todd argued the root cause was Core's refusal to adopt full-RBF as default.

**Thread:** `https://gnusha.org/pi/bitcoindev/Zpk7EYgmlgPP3Y9D@petertodd.org/` (42+ messages)

Murch agreed: "Bitcoin Core should match its default setting for `mempoolfullrbf` to the behavior of miners."

### Phase 4: Resolution (October 2024 - 2025)

- **Bitcoin Core #30493** enabled full-RBF by default (2024).
- **Bitcoin Core #30592** subsequently removed the `mempoolfullrbf` setting entirely -- full-RBF became the only behavior.

### Phase 5: Post-Mortem (May 2025)

Anthony Towns followed up on the original 2022 thread requesting empirical data on actual impact. He asked Bitrefill: "Any chance of an update on how that change has affected bitcoin/lightning payment volume for you guys?" No public response was recorded as of the archiving date.

**Assessment:** The zero-conf community's worst fears did not materialize publicly, suggesting either the transition was smoother than anticipated or affected businesses adapted without public commentary. The saga demonstrates how relay policy changes, while technically "just defaults," have real economic consequences for businesses built on specific mempool behaviors.

---

## Key Voices

### Protocol Developers & Core Contributors
- **Peter Todd** -- Prolific security researcher and provocateur. Disclosed multiple free-relay attacks. Champion of Replace-by-Fee-Rate (RBFR) as alternative to TRUC. Argued zero-conf was never secure.
- **Antoine Riard** -- Security researcher focused on L2 vulnerabilities. Discovered replacement cycling (October 2023). Advocated for responsible disclosure timelines. Proposed mainnet pinning attack demonstrations.
- **David A. Harding** -- Technical writer and analyst. Provided measured counterpoints to Todd's attack disclosures, quantifying practical costs. Detailed risk landscape analysis.
- **Murch (Mark Erhardt)** -- Bitcoin Core contributor. Key voice on relay fee policy. Advocated for full-RBF alignment with miner behavior. Quote: "Unfortunately, not knowing about an exploit falls short of proving something secure."
- **Ava Chow (achow101)** -- Bitcoin Core maintainer. Provided technical rebuttals on attack mechanics. Clarified OP_RETURN PR origins.
- **Greg Sanders** -- Architect of ephemeral anchors and OP_TEMPLATEHASH bundle proposal. Key contributor to v3/TRUC design.
- **Antoine Poinsot** -- Proposed standardness changes as prerequisite for consensus changes (BIP54). Contributed to bundle proposals.
- **Gloria Zhao** -- Lead architect of TRUC/V3 transaction relay (inferred from Optech coverage; not directly quoted in mailing list threads archived).
- **Greg Maxwell** -- When posting, provides authoritative analysis. Opposed transaction filtering: "Other people's transactions aren't our business." On OP_RETURN limits: overly restrictive rules create "serious collateral damage."
- **Pieter Wuille** -- Provided nuanced mempool policy analysis in the full-RBF debate.

### Business & Application Perspectives
- **Dario Sneidermanis (Muun)** -- Raised the alarm on full-RBF's impact on zero-conf applications.
- **Sergej Kotliar (Bitrefill)** -- Provided real-world merchant perspective on zero-conf risk.

### Community Analysts (BitcoinTalk)
- **d5000 ("Decentralization Maximalist")** -- Empirical, data-driven. "Three Doors" analogy for OP_RETURN. Argues restrictive policies create centralization incentives.
- **pooya87** -- Skeptical of developer authority and long-term predictions. Points out practical consequences developers overlook.
- **BlackHatCoiner** -- Bridges technical and philosophical discussion. "Bitcoin is honest and true money" framework.

---

## Conceptual Map

```
                    FREE RELAY (attack surface)
                         |
                         v
          DEFAULT MINIMUM RELAY FEERATES (defense)
                         |
            +------------+------------+
            |                         |
            v                         v
     UNECONOMICAL OUTPUTS        REPLACE-BY-FEE (RBF)
        (dust limits)                 |
            |                    +----+----+
            |                    |         |
            v                    v         v
     EPHEMERAL ANCHORS    KINDRED RBF   TRANSACTION PINNING
        (P2A)                  |              |
            |                  v              v
            +-------> VERSION 3 TX RELAY   CPFP CARVE-OUT
                       (TRUC / BIP431)        |
                            |                 v
                            v            ANCHOR OUTPUTS
                       CLUSTER MEMPOOL        |
                            |                 v
                            +--------> PACKAGE RELAY
                                            |
                                            v
                                         CPFP
                                            |
                                            v
                                      FEE SOURCING
                                  (endogenous vs exogenous)
                                            |
                                            v
                                   REPLACEMENT CYCLING
                                      (attack surface)
```

---

## Cross-Cutting Themes

### 1. Free Relay Is the Binding Constraint
Almost every relay policy debate ultimately returns to free relay -- the ability to consume network bandwidth without proportional cost. Todd's attacks, the dust relay debates, and DustSweep skepticism all center on this constraint. Any new policy must be evaluated against its free-relay implications.

### 2. TRUC/V3 vs. RBFR: The Two Visions
The dominant technical disagreement of 2024:
- **TRUC/V3 camp:** Restrict transaction topology to prevent pinning; requires protocol upgrades.
- **RBFR camp:** Use fee-rate as the universal replacement criterion; fixes pinning generally without requiring upgrades.
Both have trade-offs. TRUC is more targeted but requires ecosystem-wide adoption; RBFR is more general but introduces new free-relay surfaces.

### 3. Standardness Precedes Consensus
Relay/standardness changes prepare the ground for consensus changes. This is a key architectural principle (illustrated by the BIP54 prerequisite thread).

### 4. Keyless Anchors (P2A) Have Known Vulnerabilities
P2A is vulnerable to replacement cycling but remains the best available tool for covenant fee management. The tension is unresolved.

### 5. Dust Remains Unsolved
Three separate threads propose different approaches, none gaining consensus. Any solution requires voluntary participation (unlikely), miner cooperation (uncertain), or consensus changes (politically difficult).

### 6. The Relay Policy Paradox (Maxwell's Principle)
Censorship filters are simultaneously ineffective (well-funded actors circumvent them) and harmful (ordinary users cannot), making them net negative. "Other people's transactions aren't our business."

---

---

## bitcoindev Mailing List Deep Archive

Historical threads from the bitcoindev mailing list (gnusha.org/pi/bitcoindev/), sorted by date (oldest first). These represent the core technical discourse around transaction relay policy, fee estimation, RBF debates, mempool design, dust handling, and the OP_RETURN/inscriptions controversy.

- **[RFC: empty scriptPubKeys and OP_RETURN for marking unspendable txouts](https://gnusha.org/pi/bitcoindev/CANEZrP3qgo-VC5YHTSLOH5rGdv5PP4e2V6qE/)** -- 2013-02 (4 messages) -- Original OP_RETURN proposal for provably unspendable outputs
- **[On OP_RETURN in upcoming 0.9 release](https://gnusha.org/pi/bitcoindev/530BC94D.3030301@monetize.io/T/#t)** -- 2014-02 (19 messages) -- Debate over standardizing OP_RETURN in Bitcoin Core 0.9
- **[Increasing the OP_RETURN maximum payload size](https://gnusha.org/pi/bitcoindev/CA+s+GJAW+dKytucOCyR6-=wfUP_im9cZJaGu/)** -- 2014-11 (15 messages) -- First push to increase OP_RETURN data limits
- **[Use CPFP as consensus critical for Full-RBF](https://gnusha.org/pi/bitcoindev/CABm2gDq_KKhtvgvT6G=rpsv28a/)** -- 2015-11 (2 messages) -- Linking CPFP to full-RBF consensus
- **[Opt-in Full Replace-By-Fee (Full-RBF)](https://gnusha.org/pi/bitcoindev/20151202092739.GA19610@muck/)** -- 2015-12 (3 messages) -- Peter Todd's original opt-in full-RBF proposal
- **[Do we really need a mempool? (for relay nodes)](https://gnusha.org/pi/bitcoindev/CABm2gDqayOVT6YHf5w5qTOtsKC/)** -- 2015-07 (4 messages) -- Fundamental questioning of mempool necessity
- **[RBF Pinning with Counterparties and Competing Interest](https://gnusha.org/pi/bitcoindev/?t=20200601000000)** -- 2020-04 (25 messages) -- Seminal pinning attack analysis for Lightning
- **[Advances in Bitcoin Contracting: Uniform Policy and Package Relay](https://gnusha.org/pi/bitcoindev/?t=20200824094421)** -- 2020-07 (1 message) -- Glozow's comprehensive package relay vision
- **[Proposal: Full-RBF in Bitcoin Core 24.0](https://gnusha.org/pi/bitcoindev/CAGpPWDZDhusi0Dq_LLmvXG=Ef6/)** -- 2021-06 (7 messages) -- Proposal to enable full-RBF by default, sparking the full-RBF war
- **[BIP - limiting OP_RETURN / HF](https://gnusha.org/pi/bitcoindev/bfea86cbe0d63df5219b77ca2409cea1@cock/)** -- 2021-05 (25 messages) -- Debate over OP_RETURN limits and data storage on-chain
- **[Proposal: Package Mempool Accept and Package RBF](https://gnusha.org/pi/bitcoindev/CAFXO6=KYYEB9gYMYsHPyxNLbzG/)** -- 2021-09 (15 messages) -- Technical package relay and RBF integration proposal
- **[Bringing a nuke to a knife fight: Transaction introspection to stop RBF pinning](https://gnusha.org/pi/bitcoindev/CAB3F3DsGtqWo5ajc_iBGikFdTF/)** -- 2022-05 (3 messages) -- Using introspection opcodes against pinning
- **[Package Relay Proposal](https://gnusha.org/pi/bitcoindev/CAFXO6=LWM4eHM=zJhejw5981+8/)** -- 2022-05 (16 messages) -- Formal package relay BIP proposal
- **[Playing with full-rbf peers for fun and L2s security](https://gnusha.org/pi/bitcoindev/YrS7a0E7xLswLD92@petertodd./)** -- 2022-07 (26 messages) -- Testing full-RBF behavior in the wild
- **[[Opt-in full-RBF] Zero-conf apps in immediate danger](https://gnusha.org/pi/bitcoindev/CALZpt+HXMebcKg1kiN_TP-YHfz/)** -- 2022-10 (115+ messages) -- THE full-RBF war thread; zero-conf merchants vs protocol security
- **[Analysis of full-RBF deployment methods](https://gnusha.org/pi/bitcoindev/CALZpt+GQ_aEA8LOzr7E_dHwWDZ/)** -- 2022-10 (4 messages) -- Analyzing deployment strategies for full-RBF
- **[Ephemeral Anchors: Fixing V3 Package RBF against package limit pinning](https://gnusha.org/pi/bitcoindev/CAB3F3DtZyvUN7uSrvqcyKB_a-q/)** -- 2022-10 (17 messages) -- Greg Sanders' ephemeral anchors proposal
- **[Solving Multi-Party Flows Pinning with Opt-in Full-RBF](https://gnusha.org/pi/bitcoindev/CAB3F3DvbuawQwGou5mD_p814F6/)** -- 2022-11 (6 messages) -- Full-RBF as pinning defense for multiparty protocols
- **[Why Full-RBF Makes DoS Attacks on Multiparty Protocols Significantly More Expensive](https://gnusha.org/pi/bitcoindev/Y8HtctIz35tnOjlm@petertodd.org/)** -- 2023-01 (11 messages) -- Economic analysis of full-RBF security benefits
- **[A "Free" Relay Attack Taking Advantage of The Lack of Full-RBF In Core](https://gnusha.org/pi/bitcoindev/Zp6TTAJ399CKbY5s@petertodd.org/)** -- 2024-07 (39 messages) -- Peter Todd's demonstration that lack of full-RBF enables free relay attacks

---

## BitcoinTalk Deep Archive

Historical community discussions from BitcoinTalk.org, sorted by engagement (reply count).

- **[NFTs in the Bitcoin blockchain - Ordinal Theory](https://bitcointalk.org/index.php?topic=5437464.0)** -- Wind_FURY (651 replies, 9,632 views)
- **[(Ordinals) BRC-20 needs to be removed](https://bitcointalk.org/index.php?topic=5452159.0)** -- BrianH (586 replies, 7,865 views)
- **[Removing OP_return limits seems like a huge mistake](https://bitcointalk.org/index.php?topic=5539943.0)** -- takuma sato (341 replies, 6,422 views)
- **[Full RBF](https://bitcointalk.org/index.php?topic=5403730.0)** -- o_e_l_e_o (162 replies, 3,138 views)
- **[Ordinals and other non-monetary "use cases" as miner reward on 2140+](https://bitcointalk.org/index.php?topic=5499656.0)** -- takuma sato (157 replies, 1,915 views)
- **[How to give btc users no transaction fees.](https://bitcointalk.org/index.php?topic=5352036.0)** -- larry_vw_1955 (100 replies, 1,516 views)
- **[Why was Ordinal NFTs created?](https://bitcointalk.org/index.php?topic=5446379.0)** -- MeCsc (90 replies, 1,326 views)
- **[Feature Request for Bitcoin Core: Replace by Fee](https://bitcointalk.org/index.php?topic=724422.0)** -- BitcoinGirl325 (76 replies, 5,555 views)
- **[Bitcoin Fees - $59! Holy shit!](https://bitcointalk.org/index.php?topic=2104364.0)** -- coinsgod (73 replies, 3,335 views)
- **[About block size limit and transactions fees](https://bitcointalk.org/index.php?topic=5352836.0)** -- topcoin360 (72 replies, 1,275 views)
- **[173000 unconfirmed transactions, 13 transactions per second](https://bitcointalk.org/index.php?topic=2393552.0)** -- Matias (71 replies, 4,315 views)
- **[Who is paying very very large fees when not needed and why?](https://bitcointalk.org/index.php?topic=5346270.0)** -- DaveF (68 replies, 1,236 views)
- **[Insanely high miner fees](https://bitcointalk.org/index.php?topic=1868470.0)** -- toygg (59 replies, 8,504 views)
- **[TX replacement and nLockTime](https://bitcointalk.org/index.php?topic=67739.0)** -- blueadept (59 replies, 6,891 views)
- **[Transaction Cost Problem](https://bitcointalk.org/index.php?topic=2571449.0)** -- tradulant (48 replies, 910 views)

## Stacker News Deep Archive

Community discussions from Stacker News (stacker.news), sorted by sats (community upvotes). Covers RBF, mempool policy, cluster mempool, package relay, dust/UTXO management, ordinals, and OP_RETURN debates.

- **[A Comprehensive OP_RETURN Limits Q&A Resource to Combat Misinformation](https://stacker.news/items/978404)** -- tidwell (31,958 sats, 21 comments)
- **[Luke is wrong: datacarriersize was about OP_Return, since Bitcoin Core v0.10.0](https://stacker.news/items/1196553)** -- petertodd (20,300 sats, 19 comments)
- **[AMA - Casey Rodarmor creator of Ordinal Theory](https://stacker.news/items/123941)** -- rodarmor (14,245 sats, 83 comments)
- **[One-Shot Replace-by-Fee-Rate](https://stacker.news/items/392959)** -- kr (12,900 sats, 6 comments)
- **[Understanding UTXO Consolidation for Bitcoin Users](https://stacker.news/items/664880)** -- teemupleb (11,444 sats, 25 comments)
- **[How to Use Full RBF](https://stacker.news/items/90624)** -- nerd2ninja (10,700 sats, 2 comments)
- **[Recent full-RBF replacements on Mempool Observer](https://stacker.news/items/104604)** -- k00b (10,500 sats, 4 comments)
- **[I am Jolene, the Wife of Jonathan - odd text stored in recent op_return data](https://stacker.news/items/1033930)** -- k00b (10,224 sats, 10 comments)
- **[OP_RETURN Social](https://stacker.news/items/1463790)** -- rolznz (8,444 sats, 10 comments)
- **[Fee bumping with Replace-By-Fee (RBF) and Child-Pays-For-Parent (CPFP)](https://stacker.news/items/198659)** -- hugomofn (8,091 sats, 9 comments)

---

## Sources

### Stacker News
- **Site:** https://stacker.news/
- **Topics:** RBF, mempool policy, cluster mempool, package relay, dust/UTXO, ordinals, OP_RETURN

### Mailing List Threads (bitcoindev)
| Thread | URL | Messages | Date Range |
|--------|-----|----------|------------|
| Free Relay Attack (Full-RBF) | `https://gnusha.org/pi/bitcoindev/Zpk7EYgmlgPP3Y9D@petertodd.org/` | 42+ | Jul-Aug 2024 |
| Free-Relay Attack (RBF Rule #6) | `https://gnusha.org/pi/bitcoindev/Zfg%2F6IZyA%2FiInyMx@petertodd.org/` | 2+ | Mar 2024 |
| RBFR vs. CPFP Carve-Out | `https://gnusha.org/pi/bitcoindev/Zp5GW%2FyHzPB8wyjU@petertodd.org/` | 2+ | Jul 2024 |
| User-Defined Relay Scripts (BIP 1985) | `https://gnusha.org/pi/bitcoindev/cbdab6fa-93bc-44c9-80f0-6c68c6554f56n@googlegroups.com/` | 28+ | Sep-Nov 2025 |
| Taproot-Native Bundles | `https://gnusha.org/pi/bitcoindev/26b96fb1-d916-474a-bd23-920becc3412cn@googlegroups.com/` | 18+ | Jul 2025 |
| Opt-in Full-RBF / Zero-Conf | `https://gnusha.org/pi/bitcoindev/CAKiPDnTPyduCm2Db0v51m_hbCSGbZcUcCwg9=hwJGKeiFeTWBg@mail.gmail.com/` | 115+ | Oct 2022 - May 2025 |
| BIP324 Transport Performance | `https://gnusha.org/pi/bitcoindev/35d5cbfb-48ea-4cec-bbb2-6597d40d8795n@googlegroups.com/` | 1 | Mar 2026 |
| Relay Protocol Upgrade | `https://gnusha.org/pi/bitcoindev/3c384b8e-fc91-4c30-95de-6856721e3318n@googlegroups.com/` | 3 | Sep 2024 |
| Keyless Anchors + Replacement Cycling | `https://gnusha.org/pi/bitcoindev/ZqyQtNEOZVgTRw2N@petertodd.org/` | 3 | Aug 2024 |
| Mainnet Pinning Demonstrations | `https://gnusha.org/pi/bitcoindev/a647a2e2-2742-4b0e-ae84-6f84b018136fn@googlegroups.com/` | 6 | Aug-Oct 2024 |
| TRUC + P2A for CTV Fee Management | `https://gnusha.org/pi/bitcoindev/5565b149-48b7-4823-9363-89cfd70ecf09n@googlegroups.com/` | 3 | Dec 2024 |
| Relay Below 1 sat/vB | `https://gnusha.org/pi/bitcoindev/CAMHHROxVo_7ZRFy+nq_2YzyeYNO1ijR_r7d89bmBWv4f4wb9=g@mail.gmail.com/` | 5 | Jan-Feb 2025 |
| Dust UTXO Disposal Protocol | `https://gnusha.org/pi/bitcoindev/3b3328b8-bba4-4858-b53a-0e9b631044ffn@googlegroups.com/` | 6 | Mar-Apr 2026 |
| DustSweep BIP | `https://gnusha.org/pi/bitcoindev/b47aa182-bca7-44d7-bed1-f3cc2df30ef5n@googlegroups.com/` | 7 | Dec 2025 |
| Dynamic Dust (PID System) | `https://gnusha.org/pi/bitcoindev/Q4RLVZW6OK88aVcalvUK7KJJIKOXckKhB7a5zTN7LTxA-jzal3587k4yUiIMjcIBoqLI0eK4uQLZtjJGsbj1R8zsfaMDM-RGSw2V9KI6AAw=@proton.me/` | 5 | Dec 2025 |
| Pathological Transactions Non-Standard | `https://gnusha.org/pi/bitcoindev/49dyqqkf5NqGlGdinp6SELIoxzE_ONh3UIj6-EB8S804Id5yROq-b1uGK8DUru66eIlWuhb5R3nhRRutwuYjemiuOOBS2FQ4KWDnEh0wLuA=@protonmail.com/` | 8+ | Jul-Nov 2025 |

### Optech Topic Pages
| Topic | URL |
|-------|-----|
| Replace-by-Fee | https://bitcoinops.org/en/topics/replace-by-fee/ |
| Version 3 Transaction Relay (TRUC) | https://bitcoinops.org/en/topics/version-3-transaction-relay/ |
| Package Relay | https://bitcoinops.org/en/topics/package-relay/ |
| Ephemeral Anchors | https://bitcoinops.org/en/topics/ephemeral-anchors/ |
| Cluster Mempool | https://bitcoinops.org/en/topics/cluster-mempool/ |
| Free Relay | https://bitcoinops.org/en/topics/free-relay/ |
| Uneconomical Outputs | https://bitcoinops.org/en/topics/uneconomical-outputs/ |
| CPFP | https://bitcoinops.org/en/topics/cpfp/ |
| CPFP Carve-Out | https://bitcoinops.org/en/topics/cpfp-carve-out/ |
| Transaction Pinning | https://bitcoinops.org/en/topics/transaction-pinning/ |
| Anchor Outputs | https://bitcoinops.org/en/topics/anchor-outputs/ |
| Fee Sourcing | https://bitcoinops.org/en/topics/fee-sourcing/ |
| Kindred Replace-by-Fee | https://bitcoinops.org/en/topics/kindred-replace-by-fee/ |
| Replacement Cycling | https://bitcoinops.org/en/topics/replacement-cycling/ |
| Default Minimum Relay Feerates | https://bitcoinops.org/en/topics/default-minimum-transaction-relay-feerates/ |

### BitcoinTalk Threads
| Thread | URL | Replies |
|--------|-----|---------|
| Removing OP_RETURN Limits | https://bitcointalk.org/index.php?topic=5539943.0 | 341+ |
| Bitcoin 30 and Spam | https://bitcointalk.org/index.php?topic=5559215.0 | 20+ |
| BIP 110 (Reduced Data Softfork) | https://bitcointalk.org/index.php?topic=5563694.0 | 59+ |

### Bitcoin Transcripts (btctranscripts.com)
| Topic | Transcript | Event |
|-------|-----------|-------|
| Replace-by-Fee | [Replace by Fee Bug](https://btctranscripts.com/bitcoin-explained/replace-by-fee-bug) | Bitcoin Explained |
| Replace-by-Fee | [Replace by Fee (RBF)](https://btctranscripts.com/bitcoin-explained/replace-by-fee-rbf) | Bitcoin Explained |
| Replace-by-Fee | [Teach the Controversy: mempoolfullrbf](https://btctranscripts.com/bitcoinplusplus/onchain-privacy/teach-the-controversy-mempoolfullrbf) | Bitcoin++ |
| Package Relay | [Package Relay (2022)](https://btctranscripts.com/bitcoin-core-dev-tech/2022-10/2022-10-11-package-relay) | Bitcoin Core Dev Tech |
| Package Relay | [Package Relay Primer (2023)](https://btctranscripts.com/bitcoin-core-dev-tech/2023-04/2023-04-25-package-relay-primer) | Bitcoin Core Dev Tech |
| Package Relay | [Package Relay Planning (2023)](https://btctranscripts.com/bitcoin-core-dev-tech/2023-09/package-relay-planning) | Bitcoin Core Dev Tech |
| Package Relay | [Package Relay (2025)](https://btctranscripts.com/bitcoin-core-dev-tech/2025-10/package-relay) | Bitcoin Core Dev Tech |
| Package Relay | [Package Relay](https://btctranscripts.com/chaincode-podcast/package-relay) | Chaincode Podcast |
| Cluster Mempool | [Cluster Mempool (2025)](https://btctranscripts.com/bitcoin-core-dev-tech/2025-10/cluster-mempool) | Bitcoin Core Dev Tech |
| Cluster Mempool | [Cluster Mempool Explained](https://btctranscripts.com/bitcoin-magazine/cluster-mempool-explained-and-how-bitcoin-fees-actually-work-wbitcoin-core-dev) | Bitcoin Magazine |
| Cluster Mempool | [Cluster Mempool by Murch](https://btctranscripts.com/tabconf/2024/cluster-mempool-by-murch) | TABConf 2024 |
| Dust | [Analysis of Dust in UTXO-Based Cryptocurrencies](https://btctranscripts.com/scalingbitcoin/tokyo-2018/analysis-of-dust-in-utxo-based-cryptocurrencies) | Scaling Bitcoin Tokyo 2018 |
| Dust | [Dustin Trammell](https://btctranscripts.com/stephan-livera-podcast/2021-10-24-dustin-trammell) | Stephan Livera Podcast |
| Anchor Outputs | [SIGHASH_ANYPREVOUT, Ephemeral Anchors, and LN-Symmetry](https://btctranscripts.com/chaincode-podcast/sighash-anyprevout-ephemeral-anchors-and-ln-symmetry-eltoo) | Chaincode Podcast |

### Delving Bitcoin (delvingbitcoin.org)

| Thread | Posts | Views | URL |
|--------|-------|-------|-----|
| An overview of the cluster mempool proposal | 24 | 5,281 | https://delvingbitcoin.org/t/an-overview-of-the-cluster-mempool-proposal/393 |
| V3 transaction policy for anti-pinning | 41 | 4,480 | https://delvingbitcoin.org/t/v3-transaction-policy-for-anti-pinning/340 |
| Introduction to cluster linearization | 1 | 3,995 | https://delvingbitcoin.org/t/introduction-to-cluster-linearization/1032 |
| Cluster mempool definitions & theory | 21 | 3,227 | https://delvingbitcoin.org/t/cluster-mempool-definitions-theory/202 |
| Stats on compact block reconstructions | 51 | 3,061 | https://delvingbitcoin.org/t/stats-on-compact-block-reconstructions/1052 |
| Ephemeral Anchors and MEVil | 16 | 2,930 | https://delvingbitcoin.org/t/ephemeral-anchors-and-mevil/383 |
| Merging incomparable linearizations | 46 | 2,852 | https://delvingbitcoin.org/t/merging-incomparable-linearizations/209 |
| Dust Expiry: Clean the UTXO set from spam | 37 | 1,905 | https://delvingbitcoin.org/t/dust-expiry-clean-the-utxo-set-from-spam/1707 |
| Segwit Ephemeral Anchors | 13 | 1,822 | https://delvingbitcoin.org/t/segwit-ephemeral-anchors/160 |
| Cluster Mempool RBF Thoughts | 25 | 1,784 | https://delvingbitcoin.org/t/cluster-mempool-rbf-thoughts/156 |

### Raw Source Files
- `/Users/brianhirschfield/.openclaw/workspace/memory/bitcoindev-archive/raw/03-transaction-relay-fees.md`
- `/Users/brianhirschfield/.openclaw/workspace/memory/bitcoindev-archive/raw/optech-relay-fees.md`
- `/Users/brianhirschfield/.openclaw/workspace/memory/bitcoindev-archive/raw/07-bitcointalk-threads.md`
