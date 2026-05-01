# Lightning Network & Layer 2

## Overview

This file consolidates all Lightning Network and Layer 2 protocol material from three source archives:

1. **bitcoindev mailing list** (`raw/05-signatures-lightning-misc.md`) -- threads on channel jamming, Lightning CVEs, garbled circuits
2. **Bitcoin Optech topic pages** (`raw/optech-lightning-l2.md`) -- 20 topic definitions with newsletter coverage
3. **BitcoinTalk Development threads** (`raw/07-bitcointalk-threads.md`) -- community debates on Lightning vs. Liquid, Ark, L2 philosophy
4. **Bitcoin Transcripts** (`btctranscripts.com`) -- curated conference talks, podcast episodes, and developer calls covering Lightning protocol design, privacy, routing, security, and L2 innovations
5. **Delving Bitcoin** (delvingbitcoin.org) -- Deep technical threads on LN-Symmetry, ecash, ephemeral anchors, channel factories, splicing, and L2 protocols

The Lightning Network and its surrounding Layer 2 ecosystem represent Bitcoin's primary scaling strategy. Rather than increasing base-layer throughput, these protocols move transactions off-chain while preserving Bitcoin's security guarantees through cryptographic enforcement and the ability to settle disputes on-chain. The key tension across all sources: **trustlessness vs. usability** -- each L2 design makes different tradeoffs between self-custody guarantees, interactivity requirements, and operational complexity.

---

## Topics

### HTLCs

**Optech URL:** https://bitcoinops.org/en/topics/htlc/

**Key concepts:**
- Hash Time Locked Contracts are conditional payments with two clauses: a payment clause secured by a hash lock and a refund clause secured by a time lock.
- The receiver reveals a preimage to claim payment; the spender waits for time expiration to receive a refund.
- Both mechanisms require unique signatures matching the spender or receiver's public key.
- Minimal HTLC example: `(pk(Receiver) && sha256(H)) || (pk(Refundee) && older(10))`
- Earliest combined hash-time lock description dates to July 2012 on BitcoinTalk.
- Used in LN payment channels, cross-chain atomic swaps, same-chain coinswaps, zero-knowledge contingent payments, and other contract protocols.
- Point Time Lock Contracts (PTLCs) are expected to eventually replace HTLCs, offering improved privacy and efficiency.

**Status:** Referenced in BIP199. BOLTs #1233 (2025) recommends never failing HTLCs upstream when preimage is known. Implementations across LDK, Core Lightning, Eclair, LND.

**Mailing list threads:**
- Thread 10 (garbled circuits): Riard proposes garbled circuits to charge fees based on HTLC holding duration -- the unsolved "time in off-chain channels" problem.
- Thread 11 (CVE-2025-27586): Fee-bumping reserve exhaustion attack via HTLC inflation.

**BitcoinTalk threads:** None dedicated, but HTLCs discussed in context of Lightning vs. Liquid (Thread 12) and Ark FAQ (Thread 8).

**Bitcoin Transcripts:**
- [Basis of Lightning Technology 1&2](https://btctranscripts.com/bitcoin-explained/basis-of-lightning-technology-12) -- Bitcoin Explained (covers HTLC mechanics in BOLTs context)
- [Lightning Network Layer by Layer](https://btctranscripts.com/edgedevplusplus/2019/lightning-network-layer-by-layer) -- Edge Dev++ 2019 (protocol walkthrough including HTLC construction)
- [Payment Points (Nadav Kohen)](https://btctranscripts.com/lightning-conference/2019/2019-10-20-nadav-kohen-payment-points) -- Lightning Conference 2019 (HTLCs vs payment points/PTLCs)

**Newsletter coverage (selected):**
- 2025: BOLTs #1233 (03/21); LDK #3556 (02/07)
- 2024: Core Lightning #7190 (05/17)
- 2023: HTLC aggregation with covenants (11/08); replacement cycle attacks (10/25); OP_EXPIRE opcode proposed (10/25)
- 2021: Updating LN for taproot (09/01); privacy problems with HTLCs (08/25)
- 2020: CVE-2020-26896 (10/28); fee theft via SIGHASH_SINGLE (09/16); mining incentives discussion (07/01); fee ransom attacks (06/24); mempool atomicity attacks (04/29)
- 2019: Stuckless Payments (07/03); Taproot/tapscript example (05/14); Lightning Loop (03/26)

**MIM course links:** None yet.

---

### PTLCs

**Optech URL:** https://bitcoinops.org/en/topics/ptlc/

**Key concepts:**
- Point Time Locked Contracts use public keys (elliptic curve points) as locks, unlocked via signature adaptors. HTLCs use hash digests (SHA256) unlocked with preimages.
- For Schnorr signatures: PTLC keys = 32 bytes, signatures = 64 bytes.
- Using multiparty ECDSA or Schnorr key aggregation allows point locks to use zero additional block space.
- Each point lock uses different keys/signatures, **preventing correlation of payments across surveillance nodes** -- a major privacy improvement over HTLCs where the same hash appears at every hop.
- Require signature adaptors combined with Schnorr signatures for optimal implementation, though technically possible with ECDSA.

**Status:** Primarily a research/discussion topic. Awaiting broader Schnorr signature deployment and LN protocol upgrades. LN developer discussions of upgrade paths ongoing (2024).

**Mailing list threads:** None dedicated in the Lightning archive, but referenced in the DahLIAS/signature aggregation threads.

**BitcoinTalk threads:**
- Thread 7 (Taproot Adoption Failure): ABCbits highlights PTLC migration as a key future use case for Taproot/Schnorr efficiency gains in Lightning.

**Newsletter coverage (selected):**
- 2025/07/04: Claim that OP_CTV and OP_CSFS would provide advantages for PTLCs
- 2024/10/18: LN developer discussion of upgrade paths to PTLCs
- 2023/09/13: Summary of proposed LN messaging changes for PTLCs
- 2023/02/01: Using signature adaptors with PTLCs to prove acceptance of LN async payment
- 2021/09/01: Updating LN for taproot: from HTLCs to PTLCs
- 2021/08/25: Preparing for taproot: PTLCs
- 2020/12/23: Year-in-review switching LN from HTLCs to PTLCs
- 2018/10/09: Talk about implementing 2p-ECDSA for LN funding and PTLCs

**MIM course links:** None yet.

---

### Channel Jamming Attacks

**Optech URL:** https://bitcoinops.org/en/topics/channel-jamming-attacks/

**Key concepts:**
- **Liquidity jamming:** Attacker with `x` funds sends to themselves across 20+ channels while delaying settlement, temporarily locking `20x` funds belonging to others. Attacker cancels after hours and receives complete refund on fees -- attack is essentially cost-free.
- **HTLC jamming:** Attacker sends 483 small payments (maximum pending payments per channel) through 20 channels. With two channels, each containing 483 slots, an attacker can jam over 10,000 honest HTLC slots without paying fees.
- Proposed solutions include forward upfront fees, backwards upfront fees, combined bidirectional fees, nested incremental routing, fidelity bonds, and HTLC endorsement.
- Circuit Breaker software exists for local node protection.

**Status:** As of April 2021, no solution had gained widespread support. Active research continues with hybrid jamming mitigation testing (2024) and protocol proposals for upfront/hold fees (2025).

**Mailing list threads:**
- **Thread 10 -- Garbled Circuit and Channel Jamming** (January 2026, Antoine Riard): Proposes garbled circuits for secure computation between distrusting parties. Uses Taproot script trees, monotonic counters for "local channel time," heartbeat ping-pong messaging, and oblivious transfer. Limitations: no guarantee of participation in heartbeat protocols, collusion risks, increased witness data.
  - Search: `https://gnusha.org/pi/bitcoindev/?q=garbled+circuit+channel+jamming`
  - Key quote: "a reasonable way to charge fees based on HTLC holding duration" -- the unsolved problem Riard targets.

**BitcoinTalk threads:** None dedicated.

**Bitcoin Transcripts:**
- [Channel Jamming on the Lightning Network](https://btctranscripts.com/chaincode-podcast/channel-jamming-on-the-lightning-network) -- Chaincode Podcast

**Newsletter coverage (selected):**
- 2025: Protocol for upfront/hold fees (03/28)
- 2024: Hybrid jamming mitigation testing (09/27)
- 2023: DoS protection philosophy (08/09); HTLC endorsement testing (05/17); mitigation call summary (02/08)
- 2022: CircuitBreaker mitigation (12/14); reputation credentials (11/30); jamming solutions paper (11/16); overview guide (08/24)
- 2021: LN summit notes (11/10); bidirectional fees (02/17)
- 2020: Fidelity bonds (12/02); bidirectional fees (11/04); incremental routing (10/14)

**MIM course links:** None yet.

---

### HTLC Endorsement

**Optech URL:** https://bitcoinops.org/en/topics/htlc-endorsement/

**Key concepts:**
- A reputation system for LN where nodes flag incoming payments as endorsed based on past profitability from that counterparty.
- Endorsed status may be relayed forward when the HTLC moves to the next hop.
- System prioritizes endorsed HTLCs for two constrained resources: HTLC slots (pending payment capacity per channel) and liquidity (available capital in channels).
- Addresses channel jamming by denying endorsed access to attackers whose payments reduce peer profitability.

**Status:** BLIP4 defines experimental HTLC endorsement signaling protocol. Implementations: LND #8390 (2024, experimental), Eclair #2884 (2024, BLIP4), Eclair #2716 (2025, reputation tracking per-peer routing fees).

**Mailing list threads:** Referenced in Riard's garbled circuit proposal (Thread 10) as part of the broader jamming solution space.

**BitcoinTalk threads:** None.

**Newsletter coverage (selected):**
- 2025/07/18: Eclair #2716
- 2024/12/06: LND #8390
- 2024/09/27: Hybrid jamming mitigation testing
- 2024/08/16: BLIPs #27
- 2024/08/09: Eclair #2884
- 2023/08/09: Testing and data collection
- 2023/05/17: Testing for jamming prevention
- 2022/11/16: Paper on channel jamming

**MIM course links:** None yet.

---

### LN-Symmetry (Eltoo)

**Optech URL:** https://bitcoinops.org/en/topics/eltoo/ (referenced from LN-Penalty, Channel Factories, Statechains)

**Key concepts:**
- Alternative to LN-Penalty that uses state numbers rather than revocation keys.
- Any later state can spend any earlier state -- eliminates "toxic waste" problem where old states can cause fund loss.
- Enables multiparty channels (not limited to two parties) and simplifies channel factory designs.
- Requires `SIGHASH_ANYPREVOUT` (BIP 118) soft fork to function.
- Named "eltoo" by Christian Decker, later rebranded "LN-Symmetry" to reflect that both parties have symmetric power.

**Status:** Requires BIP 118 (SIGHASH_ANYPREVOUT) activation. No production implementations. Research and specification work ongoing.

**Mailing list threads:** Not directly covered in the Lightning archive threads, but referenced in the synthesis as part of Lightning's evolving state management.

**BitcoinTalk threads:** None dedicated.

**Bitcoin Transcripts:**
- [SIGHASH_ANYPREVOUT, Ephemeral Anchors, and LN-Symmetry (Eltoo)](https://btctranscripts.com/chaincode-podcast/sighash-anyprevout-ephemeral-anchors-and-ln-symmetry-eltoo) -- Chaincode Podcast
- [Christian Decker on Eltoo](https://btctranscripts.com/chaincode-residency/2019-06-25-christian-decker-eltoo) -- Chaincode Residency 2019

**Newsletter coverage (selected, from cross-references):**
- 2022/12/14: Factory-optimized LN protocol comparison
- 2019/09/11: LN-Penalty versus LN-Symmetry discussion
- 2018/12/28: Year-in-review mentioning eltoo foundations

**MIM course links:** None yet.

---

### LN-Penalty

**Optech URL:** https://bitcoinops.org/en/topics/ln-penalty/

**Key concepts:**
- The primary payment channel protocol for the Lightning Network. Penalizes a party who publishes a past state by allowing their funds to be seized by their counterparty.
- **Bidirectional:** Enables payments flowing both directions (unlike BIP65 channels).
- **Non-expiring:** Channels remain open indefinitely (unlike Spillman channels).
- **Unlimited state updates:** Theoretically unlimited; practically limited to ~1.5 billion for watchtower support.
- Required soft fork activations of BIPs 68, 112 (relative locktimes) and BIPs 141, 143 (txid malleability fixes).
- **Toxic waste:** Broadcasting old states results in total fund loss if backups are compromised or software resets.
- **Two-party only:** Cannot effectively scale to multiple users within a single channel.
- **Fully penalized:** No mechanism to adjust penalty levels beyond 100% fund seizure.

**Status:** LN-Penalty is the only fully developed payment channel protocol compatible with LN as of 2026.

**Mailing list threads:**
- Thread 11 (CVE-2025-27586): Demonstrates vulnerability in anchor-upgraded LN-Penalty channels where fee-bumping reserves can be exhausted.

**BitcoinTalk threads:**
- Thread 12 (Lightning vs. Liquid): Kruw characterizes Lightning as trustless peer-to-peer channels vs. Liquid as "a bank that stores Bitcoins."

**Newsletter coverage:**
- 2024/11/01: Timeout tree channel factories
- 2023/09/27: Covenants improving LN scalability
- 2023/08/23: Fraud proofs for outdated backup states
- 2022/12/14: Factory-optimized LN protocol comparison
- 2022/10/05: New transaction relay policies
- 2019/09/11: LN-Penalty versus LN-Symmetry discussion

**MIM course links:** None yet.

---

### Anchor Outputs

**Optech URL:** https://bitcoinops.org/en/topics/anchor-outputs/ (referenced from V3 Commitments)

**Key concepts:**
- Anchor outputs allow either channel party to fee-bump commitment transactions via CPFP after broadcast.
- Reduced endogenous fees to minimum relay rates, improving resilience to feerate spikes.
- Vulnerable to pinning attacks under the CPFP carve-out policy.
- The spec never addressed reserve provisioning -- the basis of CVE-2025-27586.
- Being superseded by V3 commitments (TRUC transactions + P2A outputs).

**Status:** Deployed across LND (default enabled), Core Lightning (default enabled), LDK (not default). Being replaced by V3 commitments.

**Mailing list threads:**
- **Thread 11 -- CVE-2025-27586 "No Santa Claus under the Lightning Sun"** (June 2025, Antoine Riard): Fee-bumping reserve exhaustion attack against anchor-upgraded channels. Attackers inflate a node's channel surface to exhaust limited fee-bumping reserves, preventing timely broadcast of commitment transactions before HTLC expiry.
  - Search: `https://gnusha.org/pi/bitcoindev/?q=CVE+lightning+vulnerability`
  - Three attack vectors: opening inbound channels, requesting outbound channels (JIT), routing more HTLCs.
  - Timeline: reported July 2022, CVE assigned March 2025, disclosed June 2025.
  - Harding's response: "I read your post twice but everything in it seems obvious."
  - Proposed mitigations: Over-provision reserves, halt channel weight increases below reserve thresholds, cooperative HTLC unlocking.

**BitcoinTalk threads:** None.

**MIM course links:** None yet.

---

### V3 Commitments

**Optech URL:** https://bitcoinops.org/en/topics/v3-commitments/

**Key concepts:**
- LN commitment transactions using version 3 transactions with TRUC policies, P2A outputs, ephemeral dust, and sibling replacement.
- Enable zero-fee commitments where onchain fees are paid via CPFP spending of an ephemeral P2A output, transmitted through package relay.
- **Evolution path:** LN-Penalty used endogenous fees (simple but fragile) --> Anchor outputs reduced fees to minimum relay but remained vulnerable to pinning --> V3/TRUC reduces pinning and enables zero-fee commitments.
- **P2A outputs:** Spendable by either party with minimal onchain space; sibling RBF enables fee increases regardless of who initiated bumping.
- **Ephemeral dust:** Allows zero-value P2A outputs under the assumption that spending small outputs is the most efficient fee addition method.
- Eliminates the problematic `update_fee` mechanism.

**Status:** Primary specification: BOLTs PR #1228 ("Zero-fee commitments using v3 transactions"). LDK #3792 introduced initial v3 commitment support (June 2025). Active developer discussion on TRUC for version-3 commitments (October 2024).

**Mailing list threads:** Referenced in CVE-2025-27586 discussion as the next-generation approach to fee management in channels.

**BitcoinTalk threads:** None.

**Newsletter coverage:**
- 2025/06/13: LDK #3792 introduces initial support for v3 commitment transactions
- 2025/02/21: Using v3 commitments for mobile wallet channel settlement without extra UTXOs
- 2024/10/18: LN developer discussion of using TRUC for version-3 LN commitments
- 2024/01/24: Proposed changes to LN for v3 relay and ephemeral anchors
- 2022/10/05: Proposed new transaction relay policies designed for LN-penalty

**MIM course links:** None yet.

---

### Simple Taproot Channels

**Optech URL:** https://bitcoinops.org/en/topics/simple-taproot-channels/

**Key concepts:**
- LND funding and commitment transactions that use taproot (P2TR) with MuSig2 scriptless multisignature signing when both parties cooperate.
- Cooperative closes look like single-key spends -- improved privacy.
- Currently use HTLCs exclusively, enabling routing through non-taproot-compatible nodes.
- PTLCs planned for future versions.
- Reduced transaction weight compared to legacy channel formats.

**Status:** Primary specification: BOLTs PR #995. Experimental support in LND. Eclair began adding support in 2025. Zeus v0.8.0 included basic functionality.

**Mailing list threads:** None dedicated in the Lightning archive, but relevant to Thread 1 (P2SKH) and Thread 19 (Taproot post-quantum security) which discuss Taproot adoption and its implications for Lightning.

**BitcoinTalk threads:**
- Thread 7 (Taproot Adoption Failure): ABCbits highlights Schnorr/Taproot efficiency gains for Lightning. Exchange inertia identified as the real blocker -- not technical merit.

**Newsletter coverage (selected):**
- 2025: 08/22, 04/11, 03/28, 03/07, 02/07, 01/24
- 2024: 10/25, 05/24, 03/13, 01/31
- 2023: 12/13, 09/13, 08/30

**MIM course links:** None yet.

---

### Splicing

**Optech URL:** https://bitcoinops.org/en/topics/splicing/

**Key concepts:**
- Transferring funds from onchain outputs into a payment channel, or from a channel to onchain outputs, without waiting for confirmation delays to spend the channel's other funds.
- **Splice-in:** Adds funds to a channel through a cooperative close that spends old channel funds to a new channel with the new deposit.
- **Splice-out:** Removes funds from a channel to independent onchain outputs.
- Distinguished from submarine swaps: splicing changes the overall channel balance, whereas submarine swaps maintain the same balance while transferring between users.

**Status:** Draft specification via BOLTs #863. Active implementations: Core Lightning (RPC commands, multi-channel splice support), LDK (splice-out, RBF negotiations, funding key rotation), Eclair (dual funding, taproot channels, public channel splicing, quiescence negotiation), LND (channel quiescence protocol), Phoenix Wallet (active support).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Bitcoin Transcripts:**
- [Lightning Privacy Splice Panel](https://btctranscripts.com/bitcoin-review-podcast/lightning-privacy-splice-panel) -- Bitcoin Review Podcast
- [Splicing: Lightning's Multiparty Future](https://btctranscripts.com/bitcoinplusplus/onchain-privacy/splicing-lightnings-multiparty-future) -- Bitcoin++
- [Rene Pickhardt on Splicing](https://btctranscripts.com/chaincode-residency/2019-06-26-rene-pickhardt-splicing) -- Chaincode Residency 2019
- [What Is Splicing](https://btctranscripts.com/stephan-livera-podcast/what-is-splicing) -- Stephan Livera Podcast

**Newsletter coverage (selected):**
- 2026: Core Lightning #8856, #8857, #8450, LDK #4427, Core Lightning #8817
- 2025: LDK #3979, Eclair #3103, Core Lightning #8021, LDK #3624, Eclair #2968, Eclair #2936
- 2024: LND #8270, Core Lightning #7719, Eclair #2925, Phoenix Wallet v2.2.0, V3 transaction topology challenges
- 2023: Core Lightning #6253, #5675; Eclair #2680; Phoenix wallet splicing; specification discussion
- 2022: BOLTs #1004; gossip discussion
- 2021: Draft specification
- 2018: Initial proposals

**MIM course links:** None yet.

---

### Dual Funding

**Optech URL:** https://bitcoinops.org/en/topics/dual-funding/

**Key concepts:**
- Creating a payment channel where both parties can contribute funds, using the "version 2 channel establishment protocol."
- Single-funded channels create asymmetry; dual funding allows channels to be immediately useful in either direction.
- Requires parties to reveal UTXO ownership (similar to coinjoin/payjoin); vulnerable to UTXO probing attacks; mitigations include PoDLE (Proof of Discrete Log Equivalency).
- Uses PSBT for interactive transaction construction.
- Requires verification that external inputs use segwit to prevent txid malleability.

**Status:** BOLTs #851 added dual funding and interactive transaction construction to LN specification (2024). Implementations: Eclair #3103 (dual funding in taproot channels, 2025), LDK #3137 (accepts peer-initiated dual-funded channels, 2024), Core Lightning (multiple updates), Eclair #2275 (experimental, 2022).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Bitcoin Transcripts:**
- [Let's Talk About Dual Funding: Protocol Overview](https://btctranscripts.com/bitcoinplusplus/onchain-privacy/lets-talk-about-dual-funding-protocol-overview) -- Bitcoin++
- [Dual Funded Channels](https://btctranscripts.com/blockstream-webinars/dual-funded-channels) -- Blockstream Webinars

**Newsletter coverage (selected):**
- 2025: Eclair #3103
- 2024: LDK #3137, Eclair #2861, BOLTs #851, requirement verification
- 2023: Core Lightning #6824, LDK #2077, zero-conf challenges
- 2022: Eclair #2463/#2461, Eclair #2275
- 2021: Liquidity ads year-in-review; dual-funded channels year-in-review
- 2020: C-Lightning #3973, PoDLE in LN, interactive funding transactions

**MIM course links:** None yet.

---

### Channel Factories

**Optech URL:** https://bitcoinops.org/en/topics/channel-factories/

**Key concepts:**
- Multi-user contract capable of opening payment channels without putting the channel-open transaction onchain.
- Multiple users deposit funds to a shared multisig address and can open payment channels between themselves using offchain transactions.
- Potential 90%+ reduction in blockchain data usage under ideal conditions.
- Channels maintain same security as traditional onchain channels through ability to broadcast if needed.
- Related to LN-Symmetry (eltoo) which simplifies multiparty state management.
- Ark has been described as a form of channel factory (2026).

**Status:** No finalized BIPs, BOLTs, or production implementations. Active research proposals (2018-2026).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None dedicated, but Ark FAQ (Thread 8) discusses related concepts of shared UTXOs with ASPs.

**Bitcoin Transcripts:**
- [Christian Decker on Channel Factories](https://btctranscripts.com/stephan-livera-podcast/2019-03-14-christian-decker-channel-factories) -- Stephan Livera Podcast 2019

**Newsletter coverage (selected):**
- 2026/01/09: Ark as channel factory
- 2024/12/13: Channel depletion reduction
- 2024/11/22: Pluggable channel factories
- 2024/11/15: OPR protocol efficiency improvements
- 2024/11/01: SuperScalar timeout tree proposal
- 2024/01/03: Fee-dependent timelocks and pool exit batching
- 2023/09/27: Covenants for scalability
- 2023/03/29: Multiparty channels and capital efficiency
- 2022/12/14: Factory-optimized protocol
- 2022/03/02: OP_EVICT opcode proposal

**MIM course links:** None yet.

---

### BOLT12 / Offers

**Optech URL:** https://bitcoinops.org/en/topics/offers/

**Key concepts:**
- Protocol for Lightning that allows nodes to request and receive invoices over LN itself (rather than out-of-band).
- Merchant generates QR code; customer scans; customer's node sends details over Lightning; merchant returns invoice over Lightning; payment sent.
- **Advantages over BOLT11:** Direct node communication enables flexible negotiation; amount can be specified in non-Bitcoin currency (e.g., USD) with automatic BTC adjustment; supports recurring payments for subscriptions and donations (impossible with BOLT11's one-time hashlocks).
- Built on onion messages for node-to-node communication.

**Status:** BOLT12 merged into Lightning RFC specifications. Core Lightning enabled offers by default (2024). LDK provides multiple support features. Eclair supports both paying and receiving via offers.

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Bitcoin Transcripts:**
- [Receiving BOLT12 Payments in LND](https://btctranscripts.com/bitcoinplusplus/2025-berlin/receiving-bolt12-payments-in-lnd) -- Bitcoin++ Berlin 2025
- [Rusty Russell on Offers](https://btctranscripts.com/lightning-conference/2019/2019-10-19-rusty-russell-offers) -- Lightning Conference 2019

**Newsletter coverage (selected):**
- 2026: BOLTs #1316
- 2025: LDK #3649
- 2024: LDK #3446, BOLT12 BIP353 update, Core Lightning #7833, BOLTs #798, LDK #3140, payer identification proposal, human-readable payment instructions
- 2023: Lightning Address ideas, Eclair #2752, LDK #2371
- 2022: Eclair #2499, Core Lightning #5646
- 2021: LN developer conference, Spark Wallet support, C-Lightning 0.10.1
- 2020: C-Lightning #4255, direct messages protocol
- 2019: Proposed BOLT for offers

**MIM course links:** None yet.

---

### Onion Messages

**Optech URL:** https://bitcoinops.org/en/topics/onion-messages/

**Key concepts:**
- Messages sent across the LN network without using HTLCs, minimizing resource usage.
- Foundational transport layer for the offers (BOLT12) protocol.
- Support reply paths for bidirectional communication.
- DoS risk concerns addressed through rate limiting proposals.

**Status:** Primary specification: BOLTs #759 (merged 2023). Implementations across Eclair, Core Lightning, and LDK with ongoing development through 2025.

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Newsletter coverage (selected):**
- 2025: Separating onion message relay from HTLC relay discussion
- 2024: Eclair #2865 (async payments/mobile peers); DoS risk discussion; Core Lightning #7455; BOLTs #1173 (failure messages); BLIPs #32 (DNS payments); LDK #2973 (interception)
- 2023: BOLTs #759 specification; LDK #2294 (reply support)
- 2022: LDK #1652 (reply paths); LDK #1503 (initial support); rate limiting proposals; bandwidth charging proposal
- 2021: Eclair #2061, #1957; C-Lightning #4921
- 2020: C-Lightning #3600 (blinded paths); LN direct messages proposal

**MIM course links:** None yet.

---

### Blinded Paths

**Optech URL:** https://bitcoinops.org/en/topics/rendez-vous-routing/

**Key concepts:**
- Also called rendez-vous routing, hidden destinations, or route blinding.
- Allows an LN node to send payment to an unannounced node without learning where that node is in the network topology or what channels it shares.
- Critical privacy feature: the sender does not learn the receiver's position in the network graph.
- Foundational building block for offers (BOLT12) protocol.

**Status:** Added to LN specification via BOLTs #765 (April 2023). Implementations: LND (experimental 2024, multipath improvements), Eclair (sending, receiving, trampoline support), LDK (comprehensive support completed January 2024), Core Lightning (forwarding support).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Newsletter coverage (selected):**
- 2025/02/28: Eclair #2993
- 2024/08/23: BLIPs #39
- 2024/08/09: LND #8735, #8764
- 2024/06/21: Eclair #2867
- 2024/06/14: LDK #3080
- 2024/04/10: LND #8159, #8160
- 2024/01/31: Eclair #2811
- 2024/01/24: LDK #2791, #2801, #2812
- 2023/10/18: LND #7267
- 2023/06/28: LND #7710, LDK #2120
- 2023/04/05: BOLTs #765
- 2022/06/15: Blinded paths discussion
- 2018/11/20: LN protocol 1.1 goals

**MIM course links:** None yet.

---

### Async Payments

**Optech URL:** https://bitcoinops.org/en/topics/async-payments/

**Key concepts:**
- Payments made when the receiver is offline. Onchain payments are inherently async, but LN requires receiver cooperation (releasing a secret upon receipt).
- Mobile nodes face particular challenges with intermittent connectivity.
- Technical solutions: PTLCs (described as the "best described trustless method" but not yet implemented), trampoline relays, adaptor signatures for proving payment acceptance, non-interactive channel open commitments.
- Async payments are described as a key feature of the Ark protocol.

**Status:** Multiple implementations underway: LDK (client and server-side logic, 2025), Eclair (mobile peer wake-up and basic async payments via trampoline relay).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Newsletter coverage (selected):**
- 2025: LDK #3628, LDK #3618
- 2024: LDK #3140, Eclair #2865, LDK #3125, LDK #2973
- 2023: Adaptor signatures discussion; proof-of-payment requests; channel commitments; Eclair #2464
- 2022: Eclair #2435; trampoline routing discussion
- 2021: Paying offline LN nodes

**MIM course links:** None yet.

---

### Multipath Payments

**Optech URL:** https://bitcoinops.org/en/topics/multipath-payments/

**Key concepts:**
- Simplified Multipath Payments (SMPs, also called Base AMP) split LN payments into two or more parts sharing the same hash and preimage, sent via different paths.
- SMP was proposed after AMP but required fewer protocol changes and preserved cryptographic proof of payment, making it the first deployed on production networks.
- Both AMP and SMP improve payment success likelihood by splitting large HTLCs into smaller ones.
- **Privacy downside with HTLCs:** Third parties observing multiple payments sharing identical hashes can deduce they are components of a single larger transaction. PTLCs would eliminate this correlation.

**Status:** Integrated across all major implementations: Core Lightning, LDK, Eclair, LND, Rust-Lightning, and Electrum. BOLTs #1031 permits slight overpaying when using multipath.

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Newsletter coverage (selected):**
- 2024: Core Lightning #7799 xpay plugin
- 2023: Payment Splitting and Switching proposal; LDK #2156 keysend support; multipath overpayment discussion
- 2022: BOLTs #1031 overpayment allowance
- 2021: Base fee effects discussion; Electrum 4.1.0 support; probabilistic path selection paper
- 2020: Multiple Eclair, LND, C-Lightning implementations; Lightning Loop; Boomerang research
- 2019: LN specification addition; LND #3499, #3442, #3390; Eclair #1153

**MIM course links:** None yet.

---

### Ecash / Chaumian Mints

**Optech URL:** https://bitcoinops.org/en/topics/ecash/

**Key concepts:**
- Centralized digital currency using blind signatures to prevent the mint from knowing user balances or transaction participants.
- Invented by David Chaum (1983). Users deposit collateral (e.g., bitcoins) with a mint to receive tokens. The mint signs tokens such that users can create valid signatures untraceable to specific tokens.
- Double-spending prevented: attempting to redeem the same token twice triggers rejection.
- **Trust model:** Both parties must trust the mint to store funds, issue legitimate tokens, and honor honest redemptions.
- Bitcoin integration: multiple implementations (notably Cashu) focus on interoperability with Bitcoin/Lightning payments.

**Status:** Modern implementations: Cashu and others with LN integration. Hashpool 0.1 uses ecash-based shares for mining pools (2025).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:**
- Thread 12 (Lightning vs. Liquid): Amaro958 questions Liquid's utility vs. Cashu (cheaper ecash via Lightning).
- Thread 10 (CoinJoin): Chaumian e-cash referenced in mixing context (WabiSabi coordinator uses blind signatures).

**Bitcoin Transcripts:**
- [Cashu and Fedimint](https://btctranscripts.com/bitcoin-review-podcast/cashu-and-fedimint) -- Bitcoin Review Podcast
- [Fedimint](https://btctranscripts.com/learning-bitcoin-and-design/fedimint) -- Learning Bitcoin and Design

**Newsletter coverage:**
- 2025/03/21: Hashpool 0.1 with ecash-based shares
- 2025/01/17: Pool miner rewards using tradeable ecash shares
- 2024/05/24: Miners payment proposal via ecash
- 2024/02/28: Sending/receiving ecash using LN and ZKCPs
- 2024/02/21: Cashu and ecash system design discussion
- 2023/08/02: Ecash with blind MuSig2 signing
- 2018/07/10: Blind signatures in scriptless scripts

**MIM course links:** None yet.

---

### Statechains

**Optech URL:** https://bitcoinops.org/en/topics/statechains/

**Key concepts:**
- Offchain system allowing a user to delegate the ability to spend a UTXO to another user, who can further delegate to a third user, etc.
- Utilize signature adaptors and a trusted third party coordinator.
- Employ eltoo mechanism with incrementing state numbers to prevent double-spending by previous delegates.
- Most recent delegate's onchain spend takes precedence.
- Originally designed for Schnorr-based signature adaptors; adaptations exist for ECDSA-based multisignatures and decrementing locktime.
- Delegated signers can spend UTXOs onchain independently without third-party permission.

**Status:** Two primary implementations: initial proposal by Ruben Somsen and a 2020 ECDSA variant without eltoo. Mercury Layer announced as a blind signing implementation (2024). Spark statechain-like protocol announced (2024).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None dedicated.

**Bitcoin Transcripts:**
- [Statechains](https://btctranscripts.com/bitcoin-core-dev-tech/2019-06/2019-06-07-statechains) -- Bitcoin Core Dev Tech 2019
- [Statechains](https://btctranscripts.com/edgedevplusplus/2019/statechains) -- Edge Dev++ 2019
- [Statechains](https://btctranscripts.com/scalingbitcoin/tokyo-2018/statechains) -- Scaling Bitcoin Tokyo 2018

**Newsletter coverage:**
- 2024/11/22: Spark statechain-like protocol announced
- 2024/01/24: Mercury Layer announced
- 2023/08/02: Blind MuSig2 signing safety discussion
- 2020/09/02: Sydney meetup discussion transcript
- 2020/07/01: Watchtowers discussion
- 2020/04/01: Implementation without Schnorr/eltoo
- 2019/06/12: Blind statechains discussion

**MIM course links:** None yet.

---

### Client-Side Validation (RGB, Taproot Assets)

**Optech URL:** https://bitcoinops.org/en/topics/client-side-validation/

**Key concepts:**
- Protocols allowing a Bitcoin transaction to commit to data whose validity is determined separate from Bitcoin's consensus rules.
- Leverage Bitcoin's anti-double-spending properties through **single-use seals**, where off-chain state (such as token ownership) is associated with specific UTXOs.
- **RGB Protocol:** Supports arbitrary reachable state and Turing-complete state evolution rules. Uses taproot-embedded OP_RETURN commitments ("tapret") for smart contract state commitment.
- **Taproot Assets (formerly Taro):** Lighter protocol inspired by RGB, leveraging taproot's commitment structure. Limited to token state types only; lacks Turing completeness. Derived from pay-to-contract construction.
- Both protocols support Lightning Network-style channels with onchain setup transactions followed by offchain state updates.

**Status:** Shielded CSV proposed (2024). RGB v0.12 announced (2025). Taproot Assets v0.4.0-alpha released (2024). LND improvements for custom channel functionality supporting Taproot Assets.

**Mailing list threads:**
- **Thread 18 -- Shielded CSV** (September 2024, Jonas Nick with Liam Eagen & Robin Linus): Novel client-side validation using Proof-Carrying Data (recursive zkSNARKs or folding schemes). Full transaction graph privacy with proof times independent of history length. Only 64 bytes ("nullifier") posted on-chain per transaction. Claimed 100 tx/s throughput.
  - Search: `https://gnusha.org/pi/bitcoindev/?q=shielded+CSV+client-side+validation`
  - Riard raised concerns about on-chain data bottleneck and nullifier verification bandwidth.
  - Key quote: "one application of Shielded CSV is adding privacy to Bitcoin at a rate of 100 transactions per second" -- Jonas Nick.

**BitcoinTalk threads:** None dedicated.

**Newsletter coverage:**
- 2026/01/30: Client-side validation and coinjoins
- 2025/07/18: RGB v0.12 announced
- 2024/10/11: LND #8960 adds custom channel functionality for taproot assets
- 2024/09/27: Shielded client-side validation proposed; LND #9095 and LND #9072
- 2024/08/23: Taproot Assets v0.4.0-alpha released
- 2023/09/13: Specifications published for taproot assets
- 2023/04/19: RGB update
- 2022/04/13: Taro transferrable token scheme

**MIM course links:** None yet.

---

### Submarine Swaps

**Optech URL:** https://bitcoinops.org/en/topics/submarine-swaps/

**Key concepts:**
- Trust-minimized atomic swaps of offchain bitcoins for onchain bitcoins.
- An HTLC payment is routed over LN to a service provider who creates an onchain output paying the same HTLC.
- Onchain receiver settles the HTLC to claim funds; Lightning Network HTLCs then settle normally.
- Enables conversion between offchain and onchain Bitcoin funds without trusting the counterparty.

**Status:** Implementations: Lightning Loop service (announced March 2019), Electrum 4.0.1 (submarine swap support, July 2020), Electrum 4.6.0 (added nostr for discoverability, 2025).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Bitcoin Transcripts:**
- [Alex Bosworth on Submarine Swaps](https://btctranscripts.com/london-bitcoin-devs/2019-07-03-alex-bosworth-submarine-swaps) -- London Bitcoin Devs 2019
- [Submarine Swaps](https://btctranscripts.com/magicalcryptoconference/2019/submarine-swaps) -- Magical Crypto Conference 2019
- [Alex Bosworth on Submarine Swaps](https://btctranscripts.com/stephan-livera-podcast/2019-10-24-alex-bosworth-submarine-swaps) -- Stephan Livera Podcast

**Newsletter coverage:**
- 2025/07/18: Electrum 4.6.0 with nostr discoverability
- 2023/06/21
- 2020/07/22: Electrum 4.0.1
- 2019/07/03: Lightning Loop user swap-ins
- 2019/03/26: Lightning Loop announcement

**MIM course links:** None yet.

---

### Swap-in-Potentiam

**Optech URL:** https://bitcoinops.org/en/topics/swap-in-potentiam/

**Key concepts:**
- Protocol facilitating immediate transfer of confirmed on-chain Bitcoin to the Lightning Network.
- Reduces trust requirements versus 0-conf channels through temporary co-ownership commitment with a Lightning Service Provider (LSP) and delayed unilateral access via timeout.
- The reusable swap address is a two-path contract: joint cosigning by both parties or unilateral spend by Alice after timeout.
- User options after funding: swap into new or existing Lightning channel with LSP; send to new on-chain address with LSP help; wait for recovery timeout if LSP is uncooperative.
- Targets mobile users experiencing extended offline periods.

**Status:** A variation called "swaproot" has been implemented in Phoenix wallet. Protocol announced in 2023.

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:** None.

**Newsletter coverage:**
- 2023/12/20: Swap-in Potentiam announced
- 2023/01/11: Non-interactive LN channel open commitments

**MIM course links:** None yet.

---

### Ark

**Optech URL:** Referenced in Channel Factories (2026/01/09: "Ark as channel factory")

**Key concepts:**
- Second-layer solution using shared UTXOs with Ark Server Providers (ASPs) and Virtual Transaction Outputs (VTXOs).
- Self-custody caveat: users retain control "as long as they interact with their ASP at least once every few days."
- Works optimally with covenants; covenant-less variant (clArk) has significant limitations (users must store signatures for unilateral exits, boarding requires two transactions, less efficient exits).
- Async payments are described as a key feature.

**Status:** Available on regtest and Liquid networks. ArkadeOS beta. Tether considering stablecoins on Ark. Three wallet implementations (Arkade Metamask, Bark, Arkaic).

**Mailing list threads:** None dedicated in the Lightning archive.

**Bitcoin Transcripts:**
- [Anchors, Shackles, Ark](https://btctranscripts.com/bitcoinplusplus/layer-2/anchors-shackles-ark) -- Bitcoin++ Layer 2

**BitcoinTalk threads:**
- **Thread 8 -- The Ark FAQ** (August 2024, BlackHatCoiner): Comprehensive FAQ with 36 merits on OP. URL: https://bitcointalk.org/index.php?topic=5505515.0
  - d5000 reported recent developments: ArkadeOS beta, Tether stablecoin interest, three wallet implementations.
  - MarryWithBTC expressed skepticism: VTXO expiry windows create fund seizure risk; softfork dependency limits adoption.
  - Key tension: "not quite custodial, not fully sovereign" -- a new form of economic intermediation.

**Newsletter coverage:**
- 2026/01/09: Ark as channel factory

**MIM course links:** None yet.

---

### Liquid Network (Federated Sidechain)

**Optech URL:** Not a dedicated Optech topic page.

**Key concepts:**
- Federated Bitcoin sidechain operated by a consortium of functionaries.
- L-BTC is a pegged representation of BTC; only federation members can execute peg-outs.
- Supports confidential transactions (hiding amounts/assets but not the interaction graph).
- Not trustless: users must trust the federation.

**Status:** Production. Used as testbed for Ark (clArk variant).

**Mailing list threads:** None dedicated in the Lightning archive.

**BitcoinTalk threads:**
- **Thread 12 -- Lightning versus the Liquid Network** (July 2024, _act_): URL: https://bitcointalk.org/index.php?topic=5502622.0
  - _act_ questions whether L-BTC is Bitcoin or altcoin. Prefers Lightning: "Lightning network is BTC."
  - BlackHatCoiner: L-BTC is "an altcoin" but one capable of benefiting Bitcoin.
  - d5000: Strongly opposes federated sidechain model; Lightning offers unilateral exit mechanisms absent in Liquid.
  - ABCbits: Neither Bitcoin nor altcoin -- "a federated Bitcoin sidechain."
  - Kruw: L-BTC is fundamentally "a bank that stores Bitcoins" vs. Lightning's trustless channels.
  - internetional: Confidential transactions hide only amounts/assets -- "entire interaction graph" remains public.
  - Amaro958: Questions Liquid's utility vs. Cashu (cheaper ecash via Lightning).

**MIM course links:** None yet.

---

### Glock (Garbled Locks) -- Optimistic Smart Contracts

**Optech URL:** Not a dedicated Optech topic page.

**Key concepts:**
- Enables optimistic smart contract verification on Bitcoin without soft forks.
- A "Garbler" signs input using a Lamport-like scheme; an "Evaluator" can derive a slashing key if the contract fails.
- "The fraud proof can literally be a Schnorr signature" -- massive simplification.
- Glock25 variant: 550x reduction in on-chain data vs. BitVM2.
- Builds on Jeremy Rubin's Delbrag and Robin Linus' BitVM3.
- No soft fork required.

**Status:** Research proposal. Paper: https://eprint.iacr.org/2025/1485

**Mailing list threads:**
- **Thread 12 -- Glock: Garbled Locks for Bitcoin** (August 2025, Liam Eagen):
  - Search: `https://gnusha.org/pi/bitcoindev/?q=glock+garbled+locks`
  - Uses new SNARK (smallest known), designated verifier construction, binary elliptic curves, adaptor signatures, verifiable secret sharing.

**BitcoinTalk threads:** None.

**MIM course links:** None yet.

---

## Curated Lightning Transcripts (btctranscripts.com)

The following 15 transcripts are curated from the 139 Lightning-tagged entries on btctranscripts.com, selected to cover distinct subtopics: history, privacy, routing, security, protocol design, implementations, fees, and wallet UX.

**History & Overview:**
- [Christian Decker: History of Lightning](https://btctranscripts.com/chaincode-residency/2018-10-22-christian-decker-history-of-lightning) -- Chaincode Residency 2018
- [Lightning History and Everything Else](https://btctranscripts.com/chaincode-podcast/lightning-history-and-everything-else) -- Chaincode Podcast
- [The Future of Lightning](https://btctranscripts.com/baltic-honeybadger/2018/the-future-of-lightning) -- Baltic Honeybadger 2018

**Privacy:**
- [Bastien Teinturier: Privacy on Lightning](https://btctranscripts.com/adopting-bitcoin/2021/2021-11-17-bastien-teinturier-privacy-on-lightning) -- Adopting Bitcoin 2021
- [Lightning Privacy](https://btctranscripts.com/chaincode-podcast/lightning-privacy) -- Chaincode Podcast
- [Sergei Tikhomirov: Lightning Privacy](https://btctranscripts.com/lightning-hack-day/2020-05-09-sergei-tikhomirov-lightning-privacy) -- Lightning Hack Day 2020
- [Vortex: ZeroLink for Lightning Opens](https://btctranscripts.com/bitcoinplusplus/onchain-privacy/vortex-zerolink-for-lightning-opens) -- Bitcoin++

**Routing & Fees:**
- [Rene Pickhardt: Path Finding in Lightning](https://btctranscripts.com/chaincode-residency/2019-06-26-rene-pickhardt-path-finding-lightning-network) -- Chaincode Residency 2019
- [How to Charge Lightning](https://btctranscripts.com/scalingbitcoin/stanford-2017/how-to-charge-lightning) -- Scaling Bitcoin Stanford 2017
- [Alex Bosworth: Lightning Routing](https://btctranscripts.com/lightning-hack-day/2021-03-27-alex-bosworth-lightning-routing) -- Lightning Hack Day 2021

**Security & Attacks:**
- [Attacks on Lightning](https://btctranscripts.com/bitcoin-research-week-2024/attacks-on-lightning) -- Bitcoin Research Week 2024
- [Lightning Network Security Analysis](https://btctranscripts.com/blockchain-protocol-analysis-security-engineering/2017/lightning-network-security-analysis) -- BPASE 2017
- [Hardening Lightning](https://btctranscripts.com/blockchain-protocol-analysis-security-engineering/2018/hardening-lightning) -- BPASE 2018

**Scaling & Protocol:**
- [Scaling Lightning Panel](https://btctranscripts.com/bitcoinplusplus/2025-berlin/scaling-lightning-panel-lightning++-berlin-2025) -- Bitcoin++ Berlin 2025
- [Lightning on Taproot](https://btctranscripts.com/bitcoinplusplus/layer-2/lightning-on-taproot) -- Bitcoin++ Layer 2

---

## Key Cross-Cutting Themes

### The Fee Management Evolution
LN-Penalty endogenous fees --> Anchor outputs (CPFP) --> V3 commitments (TRUC + P2A + package relay). Each generation addresses the prior's vulnerability to feerate spikes and transaction pinning.

### Privacy Progression
HTLCs (same hash at every hop, correlatable) --> PTLCs (unique keys per hop, uncorrelatable) --> Blinded paths (receiver location hidden) --> Onion messages (metadata-minimal communication) --> BOLT12/Offers (in-band invoice negotiation).

### The Trustlessness Spectrum
Fully trustless (Lightning/LN-Penalty) --> Semi-trusted (Statechains, Ark with ASPs) --> Federated (Liquid) --> Custodial (Ecash mints). Each step trades sovereignty for usability, capacity, or simplicity.

### The Covenant Dependency
Multiple L2 proposals (channel factories, Ark, LN-Symmetry) would work significantly better -- or only work at all -- with covenant opcodes (CTV, CSFS, APO/ANYPREVOUT). This creates a soft fork dependency that constrains the L2 design space.

---

---

## bitcoindev Mailing List Deep Archive

Historical threads from the bitcoindev mailing list (gnusha.org/pi/bitcoindev/), sorted by date (oldest first). These represent the core technical discourse around Lightning Network development, payment channels, sidechains, channel factories, and Layer 2 protocol design.

- **[[ANN] Micropayment Channel Implementation](https://gnusha.org/pi/bitcoindev/44f8fd60-be4a-436d-a132-422/)** -- 2013-06 (1 message) -- Early micropayment channel implementation announcement
- **[Bi-directional micropayment channels with CHECKLOCKTIMEVERIFY](https://gnusha.org/pi/bitcoindev/20150111222447.GA15168@savi/)** -- 2015-01 (9 messages) -- Bidirectional channels using CLTV, key building block for Lightning
- **[Multi-chain payment channel nodes](https://gnusha.org/pi/bitcoindev/CABaSBaz_-uL1+NSPT7r+VGGDA5/)** -- 2015-09 (1 message) -- Cross-chain payment channel design
- **[Lightning Network's effect on miner fees](https://gnusha.org/pi/bitcoindev/561EEB5C.3000500@gmail.com/)** -- 2015-10 (7 messages) -- Early analysis of how LN would affect on-chain fee market
- **[Some more lightning-related git repos](https://gnusha.org/pi/bitcoindev/CABaSBaxA-Vcz92Eq8ogpDDdKJZ/)** -- 2016-01 (1 message) -- Lightning implementation progress tracking
- **[Simple Bitcoin Payment Channel Protocol v0.1 draft](https://gnusha.org/pi/bitcoindev/87oa8q5s6j.fsf@rustcorp.com/)** -- 2016-05 (2 messages) -- Rusty Russell's payment channel protocol draft
- **[BIP draft: HTLC transactions](https://gnusha.org/pi/bitcoindev/201607200617.40917.luke@das/)** -- 2016-07 (5 messages) -- Formal HTLC transaction BIP proposal
- **[Could a sidechain protocol create an addressable "Internet of Blockchains"?](https://gnusha.org/pi/bitcoindev/CAAt2M19Vkbp82Pat7dSrdunFth/)** -- 2016-10 (2 messages) -- Sidechain interoperability vision
- **[Fwd: [Mimblewimble] Lightning in Scriptless Scripts](https://gnusha.org/pi/bitcoindev/CABaSBaw5+uVpRT=KtZwB2-pE4W/)** -- 2017-03 (1 message) -- Scriptless scripts enabling private Lightning payments
- **[[RFC] Lightning invoice/payment format draft](https://gnusha.org/pi/bitcoindev/ogoa6o$o4s$1@blaine.gmane.o/)** -- 2017-06 (4 messages) -- BOLT 11 invoice format development
- **[Payment Channel Payouts: An Idea for Improving P2Pool Scalability](https://gnusha.org/pi/bitcoindev/bf9d6c9d-7cd4-bdce-c4f9-aac/)** -- 2017-08 (1 message) -- Payment channels for mining pool payouts
- **[BIP proposal for Lightning-oriented multiaccount multisig HD wallets](https://gnusha.org/pi/bitcoindev/2568a65f-3dad-315f-3959-cea/)** -- 2017-08 (5 messages) -- HD wallet design for Lightning node operators
- **[Sidechain headers on mainchain (unification of drivechains and spv proofs)](https://gnusha.org/pi/bitcoindev/CAGL6+mFqrnTXOwse3Zuu-GuRYx/)** -- 2017-09 (8 messages) -- Drivechain technical design
- **[eltoo: A Simplified update Mechanism for Lightning and Off-Chain Contracts](https://gnusha.org/pi/bitcoindev/?t=20180501000000)** -- 2018-04 (13 messages) -- Christian Decker's eltoo/LN-Symmetry proposal
- **[Fwd: AMP: Atomic Multi-Path Payments over Lightning](https://gnusha.org/pi/bitcoindev/?t=20180209074320)** -- 2018-02 (1 message) -- Atomic multipath payment design for Lightning
- **[Fwd: Post-Schnorr lightning txes](https://gnusha.org/pi/bitcoindev/?t=20180301000000)** -- 2018-02 (1 message) -- How Schnorr signatures improve Lightning transactions
- **[RBF Pinning with Counterparties and Competing Interest](https://gnusha.org/pi/bitcoindev/?t=20200601000000)** -- 2020-04 (25 messages) -- Critical pinning attack on Lightning HTLC resolution
- **[Lightning - Is HTLC vulnerable? And mention of Channel Factories](https://gnusha.org/pi/bitcoindev/?t=20200824094421)** -- 2020-07 (3 messages) -- HTLC vulnerability analysis and channel factory discussion
- **[Nucleus: Capital-efficient multipeer Lightning payment channels](https://gnusha.org/pi/bitcoindev/1a7c7373-5511-d5f4-4aa9-8c19c3c0303d@onionmail.org/)** -- 2023-08 (1 message) -- Multi-peer channel design for capital efficiency

---

## BitcoinTalk Deep Archive

Historical community discussions from BitcoinTalk.org, sorted by engagement (reply count).

- **[The Lightning Network FAQ](https://bitcointalk.org/index.php?topic=5158920.0)** -- Rath_ (1602 replies, 35,301 views)
- **[The Lightning Network node experience](https://bitcointalk.org/index.php?topic=5369431.0)** -- Rath_ (184 replies, 3,586 views)
- **[[ANNOUNCE] Micro-payment channels implementation now in bitcoinj](https://bitcointalk.org/index.php?topic=244656.0)** -- Mike Hearn (114 replies, 29,569 views)
- **[Pegged Sidechains [PDF Whitepaper]](https://bitcointalk.org/index.php?topic=831527.0)** -- dillpicklechips (110 replies, 14,674 views)
- **[Bitcoin Scaling Solution Without Lightning Network...](https://bitcointalk.org/index.php?topic=5070680.0)** -- cfbtcman (109 replies, 1,762 views)
- **[Lightning Network vs Bitcoin cash](https://bitcointalk.org/index.php?topic=2618772.0)** -- complexMachines9 (105 replies, 1,467 views)
- **[Can Lightning network work decentralized?](https://bitcointalk.org/index.php?topic=2679337.0)** -- sjefdeklerk (85 replies, 1,239 views)
- **[[Guide] FULL NODE OpenSUSE 15.3: bitcoind + electrs + c-lightning + RTL](https://bitcointalk.org/index.php?topic=5366854.0)** -- n0nce (71 replies, 2,255 views)
- **[Sidechain Technical Feasibility Discussion](https://bitcointalk.org/index.php?topic=566704.0)** -- thezerg (59 replies, 14,011 views)
- **[[Discussion] Taro: A new protocol for multi-asset Bitcoin and Lightning](https://bitcointalk.org/index.php?topic=5393585.0)** -- OmegaStarScream (50 replies, 1,220 views)
- **[Basics of the Lightning Network](https://bitcointalk.org/index.php?topic=4940536.0)** -- Rath_ (48 replies, 2,486 views)
- **[Won't Bitcoin block size be resolved through simple market economics?](https://bitcointalk.org/index.php?topic=5301075.0)** -- No_2 (45 replies, 794 views)
- **[The Lightning Network's penalty system in action](https://bitcointalk.org/index.php?topic=3198986.0)** -- Wind_FURY (44 replies, 798 views)
- **[Lightning doesn't solve the scaling problem](https://bitcointalk.org/index.php?topic=5305421.0)** -- Antihero (43 replies, 707 views)
- **[Lightning Network VS SegWit2Mb(S2X)](https://bitcointalk.org/index.php?topic=2654925.0)** -- hugeblack (43 replies, 642 views)

## Stacker News Deep Archive

Community discussions from Stacker News (stacker.news), sorted by sats (community upvotes). Covers Lightning Network, channel jamming, splicing, BOLT12 offers, Ark protocol, and ecash.

- **[Blockstream Talk #33 - Expanding Bitcoin's Global Reach Using Lightning](https://stacker.news/items/333828)** -- blockstream_official (51,737 sats, 5 comments)
- **[Announcing LNsploit - A LN exploit tool](https://stacker.news/items/80134)** -- TonyGiorgio (43,845 sats, 24 comments)
- **[Dusty Daemon | Core Lightning dev & splicing implementer | AMA](https://stacker.news/items/60859)** -- dusty (25,821 sats, 34 comments)
- **[Fedimint and Cashu ecash are gift cards](https://stacker.news/items/397764)** -- Scoresby (16,462 sats, 67 comments)
- **[[meta] The ~fedimint territory is now switched over to ~ecash](https://stacker.news/items/416717)** -- TonyGiorgio (13,590 sats, 20 comments)
- **[Core Lightning v23.08: Satoshi's Successor Part III - Experimental Features](https://stacker.news/items/237229)** -- blockstream_official (12,100 sats, 3 comments)
- **[New LDK Blog Post: BOLT12 Has Arrived](https://stacker.news/items/524915)** -- spiral (6,070 sats, 4 comments)
- **[The Bitcoin LN Protocol BOLT12 - Current status and next steps](https://stacker.news/items/735926)** -- rod (5,585 sats, 2 comments)
- **[Dual-Funding, Splicing & Bolt12 Offers In Eclair](https://stacker.news/items/203610)** -- AR0w (5,022 sats, 17 comments)
- **[Awesome Lightning Network](https://stacker.news/items/275365)** -- beorange (4,433 sats, 8 comments)

---

## Sources

### Stacker News
- **Site:** https://stacker.news/
- **Topics:** Lightning Network, channel jamming, splicing, BOLT12/offers, Ark protocol, ecash (Cashu/Fedimint)

### Bitcoin Optech
- **Base URL:** https://bitcoinops.org/en/topics/
- Topics covered: Channel jamming attacks, HTLC endorsement, HTLCs, PTLCs, Simple Taproot channels, Splicing, Dual funding, Channel factories, Offers (BOLT12), Onion messages, Async payments, Multipath payments, Blinded paths, Ecash, Statechains, Client-side validation, Submarine swaps, Swap-in-Potentiam, LN-Penalty, V3 commitments

### bitcoindev Mailing List
- **Base URL:** https://gnusha.org/pi/bitcoindev/
- **Source file:** `raw/05-signatures-lightning-misc.md`
- Threads with Lightning/L2 relevance:
  - Thread 10: Garbled Circuit and Channel Jamming (Riard, Jan 2026)
  - Thread 11: CVE-2025-27586 -- anchor output reserve exhaustion (Riard, Jun 2025)
  - Thread 12: Glock -- Garbled Locks for Bitcoin (Eagen, Aug 2025)
  - Thread 18: Shielded CSV -- client-side validation (Nick, Sep 2024)

### BitcoinTalk Development & Technical Discussion
- **Base URL:** https://bitcointalk.org/
- **Source file:** `raw/07-bitcointalk-threads.md`
- Threads with Lightning/L2 relevance:
  - Thread 7: Taproot Adoption Failure -- PTLC migration path (https://bitcointalk.org/index.php?topic=5567590.0)
  - Thread 8: The Ark FAQ (https://bitcointalk.org/index.php?topic=5505515.0)
  - Thread 12: Lightning versus the Liquid Network (https://bitcointalk.org/index.php?topic=5502622.0)
  - Thread 3: Ordinals/Non-Monetary Use -- L2 scaling philosophy (https://bitcointalk.org/index.php?topic=5499656.0)

### Bitcoin Transcripts
- **Base URL:** https://btctranscripts.com/
- Curated transcript categories with Lightning/L2 relevance:
  - **lightning** (139 transcripts total; 15 curated above covering history, privacy, routing, security, scaling)
  - **splicing** (4 transcripts): splice panel, multiparty future, Pickhardt tutorial, SLP overview
  - **channel_jamming** (1 transcript): Chaincode Podcast deep-dive
  - **channel_factories** (1 transcript): Decker on SLP
  - **dual_funding** (2 transcripts): Bitcoin++ overview, Blockstream webinar
  - **ecash** (2 transcripts): Cashu/Fedimint review, Learning Bitcoin & Design
  - **statechains** (3 transcripts): Core Dev Tech, Edge Dev++, Scaling Bitcoin
  - **submarine_swaps** (3 transcripts): Bosworth at London Bitcoin Devs, Magical Crypto, SLP
  - **offers** (2 transcripts): BOLT12 in LND at Bitcoin++ 2025, Rusty Russell at Lightning Conference 2019
  - **eltoo** (2 transcripts): Chaincode Podcast on APO/eltoo, Decker at Chaincode Residency

### Delving Bitcoin (delvingbitcoin.org)

| Thread | Posts | Views | URL |
|--------|-------|-------|-----|
| Ecash TIDES using Cashu and Stratum v2 | 35 | 5,416 | https://delvingbitcoin.org/t/ecash-tides-using-cashu-and-stratum-v2/870 |
| LN-Symmetry Project Recap | 17 | 4,088 | https://delvingbitcoin.org/t/ln-symmetry-project-recap/359 |
| Building Intuition for the Cashu Blind Signature Scheme | 4 | 3,897 | https://delvingbitcoin.org/t/building-intuition-for-the-cashu-blind-signature-scheme/506 |
| Lightning transactions with v3 and ephemeral anchors | 23 | 2,789 | https://delvingbitcoin.org/t/lightning-transactions-with-v3-and-ephemeral-anchors/418 |
| SuperScalar: Laddered Timeout-Tree-Structured Decker-Wattenhofer Factories | 34 | 2,225 | https://delvingbitcoin.org/t/superscalar-laddered-timeout-tree-structured-decker-wattenhofer-factories/1143 |
| Stable Channels -- peer-to-peer dollar balances on Lightning | 12 | 2,050 | https://delvingbitcoin.org/t/stable-channels-peer-to-peer-dollar-balances-on-lightning/875 |
| Payjoin-in-Potentiam: Externally fund an LSP channel open with one transaction | 6 | 1,955 | https://delvingbitcoin.org/t/payjoin-in-potentiam-externally-fund-an-lsp-channel-open-with-one-transaction/749 |
| LN Summit 2024 Notes & Summary/Commentary | 4 | 1,487 | https://delvingbitcoin.org/t/ln-summit-2024-notes-summary-commentary/1198 |
| Ecash and lightning via ZKCP | 3 | 1,349 | https://delvingbitcoin.org/t/ecash-and-lightning-via-zkcp/586 |
| 0conf LN channels and v3 anchors | 7 | 1,274 | https://delvingbitcoin.org/t/0conf-ln-channels-and-v3-anchors/494 |
