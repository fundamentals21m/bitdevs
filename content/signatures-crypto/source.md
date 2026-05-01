# Signatures, Cryptography & Taproot

## Overview

This is the consolidated reference for all signature schemes, cryptographic primitives, and Taproot-related topics relevant to Bitcoin development. It merges content from three sources:

1. **bitcoindev mailing list archive** (19 threads on Schnorr, secp256k1, FROST/multisig, Lightning, and related cryptographic discussions)
2. **Bitcoin Optech topic pages** (17 topic summaries with newsletter indexes)
3. **Bitcoin Transcripts** (82+ transcripts from conferences, podcasts, and dev sessions covering 12 signature/crypto topics)
4. **Delving Bitcoin** (delvingbitcoin.org) -- Deep technical threads on MuSig2, FROST, CISA, silent payments, Taproot, and PSBTs

Each section below includes: Optech URLs, BIP references, mailing list threads, MIM course links where applicable, key concepts, and status.

---

## Topics

### Schnorr Signatures (BIP-340)

**Optech:** https://bitcoinops.org/en/topics/schnorr-signatures/
**BIP:** 340
**Status:** Activated -- part of the taproot soft fork (November 2021, block 709,632)
**MIM:** https://secp256k1.magicinternetmath.com/

**Key concepts:**
- Digital signatures providing equivalent security to ECDSA with additional benefits
- X-only public keys (32 bytes vs 33 for compressed)
- Compact signature serialization (no DER encoding overhead)
- Multiparty signature support (MuSig protocol)
- Nonce generation (RFC6979 vs BIP340 procedures)
- Evenness tiebreaker mechanism for y-coordinate
- Batch verification compatibility
- Differential power analysis mitigation
- Challenge hash: `e = H(R, P, m)` (pubkey-prefixed, essential for aggregation schemes like MuSig)

**Mailing list threads:**

- **P2SKH (Pay to Schnorr Key Hash)** -- March 2026, 17+ messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=pay+schnorr+key+hash+P2SKH`
  - Proposer sashabeton argues for compact 20-byte hash commitment upgrading P2WPKH to Schnorr. Martin Habovstiak argues Taproot adoption should not be fragmented. waxwing/AdamISZ explains BIP340 pubkey prefixing is essential for aggregation: "aggregation in a bitcoin context means *aggregating arbitrary, new, ephemeral keys*." Ethan Heilman analyzes RIPEMD-160 collision costs (~$100K-$2M per collision).

- **Data Embedding in Schnorr Signatures** -- Oct-Nov 2025, 19+ messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=embed+data+schnorr`
  - waxwing/AdamISZ's "half-affirmative" conclusion: embedding data into BIP340 (P, R, s) tuples without grinding requires leaking the private key. Greg Maxwell: "grinding gets you a 12% embedding rate." Andrew Poelstra: R cannot be forced to arbitrary values without creating NUMS points.

- **Taproot is post-quantum secure (script-path spends)** -- July-Aug 2025, 3 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=taproot+post-quantum+script-path`
  - Tim Ruffing proves quantum attackers need at least 2^81 SHA256 evaluations. Ethan Heilman distinguishes quantum-resistant outputs vs signatures: "You really want quantum secure outputs/script commitments as the foundation for everything else you do."

**Optech newsletter coverage:** Extensive from 2018-2024 covering BIP drafts, implementation in Bitcoin Core/libsecp256k1, taproot review, and wallet support.

**Bitcoin Transcripts (top 5 of 15):**
- [Schnorr Signatures for Bitcoin: Challenges & Opportunities](https://btctranscripts.com/blockchain-protocol-analysis-security-engineering/2018/schnorr-signatures-for-bitcoin-challenges-opportunities) -- BPASE 2018
- [How to Design Schnorr Signatures](https://btctranscripts.com/bitcoinology/how-to-design-schnorr-signatures) -- Bitcoinology
- [Tim Ruffing on Schnorr Multisig](https://btctranscripts.com/london-bitcoin-devs/2020-06-17-tim-ruffing-schnorr-multisig) -- London Bitcoin Devs
- [Schnorr, MuSig, FROST and More](https://btctranscripts.com/chaincode-podcast/schnorr-musig-frost-and-more) -- Chaincode Podcast
- [Schnorr Taproot Workshop](https://btctranscripts.com/misc/2019-09-27-schnorr-taproot-workshop) -- Bitcoin Optech Workshop

---

### Taproot (BIP-341)

**Optech:** https://bitcoinops.org/en/topics/taproot/
**BIP:** 341
**Status:** Activated at block height 709,632 (November 2021)

**Key concepts:**
- P2TR (Pay-to-Taproot) output type
- Keypath spending (single Schnorr signature, most common path)
- Scriptpath spending (reveals a committed script branch via MAST)
- Internal taproot key
- Leaf versions for future script upgrades
- X-only Schnorr public keys (32 bytes)
- Privacy: keypath spends indistinguishable from single-sig regardless of underlying complexity

**Mailing list threads:**

- **P2SKH debate** (Thread 1 above) -- illustrates tension between output type proliferation and anonymity set consolidation around Taproot

- **Taproot post-quantum security** -- July-Aug 2025
  - Tim Ruffing proves script-path spends are post-quantum secure under quantum random oracle model. Justifies two-stage softfork: (1) add PQ signature schemes to scripting, (2) later disable ECDSA/Schnorr when quantum threat matures.

- **Human meaningful witness versioning** -- July 2025, 9 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=human+meaningful+witness+versioning`
  - Heilman proposes mnemonics for witness versions. Greg Maxwell: "A recipient's script is fundamentally none of the sender's business." Illuminates design philosophy behind Bech32m and witness versioning.

- **Garbled Circuits and Channel Jamming** -- Jan 2026
  - Search: `https://gnusha.org/pi/bitcoindev/?q=garbled+circuit+channel+jamming`
  - Antoine Riard proposes Taproot script trees covering HTLC commitment timeframes with monotonic counters and garbled circuits.

- **Glock (Garbled Locks)** -- Aug 2025
  - Search: `https://gnusha.org/pi/bitcoindev/?q=glock+garbled+locks`
  - Paper: https://eprint.iacr.org/2025/1485
  - Liam Eagen: "the fraud proof can literally be a Schnorr signature." Optimistic smart contract verification without soft forks. 550x reduction vs BitVM2.

**Optech newsletter coverage:** Extensive from 2018-2025 covering activation debates, wallet support, LN integration, quantum analysis, and implementation across major wallets/libraries.

**Bitcoin Transcripts (top 5 of 29):**
- [Taproot and Graftroot](https://btctranscripts.com/edgedevplusplus/2018/taproot-and-graftroot) -- Edge Dev++ 2018
- [Andrew Poelstra on Taproot](https://btctranscripts.com/mit-bitcoin-expo/mit-bitcoin-expo-2020/2020-03-07-andrew-poelstra-taproot) -- MIT Bitcoin Expo 2020
- [Secure Protocols on BIP Taproot](https://btctranscripts.com/breaking-bitcoin/2019/secure-protocols-bip-taproot) -- Breaking Bitcoin 2019
- [Simple Taproot Channels](https://btctranscripts.com/chaincode-podcast/simple-taproot-channels) -- Chaincode Podcast
- [Taproot on Lightning](https://btctranscripts.com/advancing-bitcoin/2020/2020-02-06-antoine-riard-taproot-lightning) -- Advancing Bitcoin 2020

---

### Tapscript (BIP-342)

**Optech:** https://bitcoinops.org/en/topics/tapscript/
**BIP:** 342
**Status:** Activated as part of the taproot soft fork (November 2021)

**Key concepts:**
- Scripting language for taproot script-path spends
- OP_CHECKSIGADD replaces OP_CHECKMULTISIG and OP_CHECKMULTISIGVERIFY
- OP_SUCCESS opcodes: previously disabled opcodes redefined to unconditionally pass (enabling future soft-fork upgrades)
- Signature hash calculation differs from legacy script and BIP143 v0 segwit
- Resource limits for script execution
- Signature malleability considerations

**Mailing list threads:**

- **Revisiting secp256r1 signatures** -- July-Aug 2025, 5 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=revisiting+secp256r1+signatures`
  - Josh Doman proposes P256 support via Tapscript: 33-byte keys use P256 ECDSA, 32-byte keys continue using Schnorr. P256 validation ~2-3x slower than secp256k1. conduition argues post-quantum may overtake the timeline.

**Optech newsletter coverage:** 2019-2023 covering OP_SUCCESS, resource limits, malleability, and implementation.

**Bitcoin Transcripts (2):**
- [BIP Taproot & BIP Tapscript](https://btctranscripts.com/sf-bitcoin-meetup/2019-12-16-bip-taproot-bip-tapscript) -- SF Bitcoin Meetup
- [AJ Towns on Schnorr, Taproot, Tapscript BIPs](https://btctranscripts.com/stephan-livera-podcast/2019-12-27-aj-towns%E2%80%93schnorr-taproot-tapscript-bips) -- Stephan Livera Podcast

---

### MuSig / MuSig2 (BIP-327)

**Optech:** https://bitcoinops.org/en/topics/musig/
**BIPs:** 327 (MuSig2), 328 (key derivation), 373 (PSBT fields), 390 (descriptors)
**Status:** Active development and production usage. BIP327 assigned 2023. Libsecp256k1 support merged. Production usage in Lightning Network (LND, Eclair) and wallet software.

**Key concepts:**
- **MuSig (MuSig1):** Three communication rounds during signing
- **MuSig2:** Two rounds (one can combine with key exchange). BIP327 specification. Requires strict precautions against repeated session attacks.
- **MuSig-DN (Deterministic Nonce):** Resists repeated session vulnerabilities but more complex
- Key aggregation: combined public key indistinguishable from single-party key
- Nonce management and session security
- Single pubkey + single signature onchain regardless of participant count
- Privacy: transactions indistinguishable from single-signer transactions

**Mailing list threads:**

- **P2SKH thread** -- waxwing/AdamISZ explains pubkey prefixing in BIP340 is essential for MuSig aggregation

- **DahLIAS thread** (see CISA section) -- MuSig-style aggregation across transaction inputs

**Optech newsletter coverage:** Extensive 2018-2026 covering protocol publication, security vulnerabilities, LND/Eclair integration, blind signing for vaults, descriptor parsing (BIP390), and field reports from BitGo and Lightning Labs Loop.

**Bitcoin Transcripts (5):**
- [Jonas Nick on MuSig2](https://btctranscripts.com/iacr/2021-08-16-jonas-nick-musig2) -- IACR 2021
- [Tim Ruffing on MuSig2](https://btctranscripts.com/london-bitcoin-devs/2022-08-11-tim-ruffing-musig2) -- London Bitcoin Devs
- [Tim Ruffing on MuSig2](https://btctranscripts.com/realworldcrypto/2021/2021-01-12-tim-ruffing-musig2) -- Real World Crypto 2021
- [Schnorr, MuSig, FROST and More](https://btctranscripts.com/chaincode-podcast/schnorr-musig-frost-and-more) -- Chaincode Podcast
- [Jonas Nick & Tim Ruffing on MuSig2](https://btctranscripts.com/stephan-livera-podcast/2020-10-27-jonas-nick-tim-ruffing-musig2) -- Stephan Livera Podcast

---

### FROST / Threshold Signatures

**Optech (Threshold):** https://bitcoinops.org/en/topics/threshold-signature/
**Status:** Active development. Experimental implementations and signing devices. No consensus-level activation required (works with existing Schnorr/Taproot).

**Key concepts:**
- FROST (Flexible Round-Optimized Schnorr Threshold signatures)
- k-of-n threshold: any k participants can sign without remaining n-k
- Secret shares via verifiable secret sharing
- Single public key + single signature onchain (indistinguishable from single-sig)
- **ChillDKG:** Distributed key generation protocol for FROST
  - Repo: https://github.com/BlockstreamResearch/bip-frost-dkg
  - Authors: Tim Ruffing, Jonas Nick
  - Blame functionality for identifying faulty parties
  - Taproot-safe threshold public key by default
- **ROAST:** Alternative threshold signature scheme
- **Frostsnap:** Experimental signing device implementation
- **FROSTR:** Library implementation

**Mailing list threads:**

- **BIP Draft: FROST Signing** -- July-Aug 2024, 2 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=FROST+signing+bitcoin`
  - Draft: https://github.com/siv2r/bip-frost-signing
  - Sivaram Dhakshinamoorthy's BIP draft covering design specs, operational guidance, security analysis, Python reference implementation with test vectors. Complements ChillDKG. References RFC 9792.

- **ChillDKG: Distributed Key Generation for FROST** -- July-Dec 2024, 4 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=ChillDKG+distributed+key+generation+FROST`
  - v0.2.0: Security fix (CertEq signature now covers entire message), blame functionality, Taproot-safe threshold public key by default, symmetric encryption for secret shares, Python reference implementation.

- **FROST Signing Demo + Taproot Integration** -- July-Sep 2025, 2 messages
  - Christopher Allen (Blockchain Commons) hosted public demo of working FROST signing tools for Bitcoin. Key question: how FROST signatures should be "tweaked" for Taproot compatibility.
  - "FROST is an important next generation of multisig that makes Bitcoin more resilient" -- Christopher Allen

**Optech newsletter coverage:** 2018-2025 covering FROST/ROAST talks, Frostsnap, FROSTR, ChillDKG drafts, and privacy-enhanced cosigning.

**Bitcoin Transcripts (5):**
- [FROST in Bitcoin Core Dev Tech](https://btctranscripts.com/bitcoin-core-dev-tech/2022-10/2022-10-11-frost) -- Bitcoin Core Dev Tech 2022
- [Threshold Schnorr Signatures](https://btctranscripts.com/cryptoeconomic-systems/2019/threshold-schnorr-signatures) -- Cryptoeconomic Systems 2019
- [Komlo & Crites on FROST](https://btctranscripts.com/misc/2022-08-07-komlo-crites-frost) -- 2022
- [Schnorr, MuSig, FROST and More](https://btctranscripts.com/chaincode-podcast/schnorr-musig-frost-and-more) -- Chaincode Podcast
- [FROST: The Production Impact and Why It Matters](https://btctranscripts.com/tabconf/2024/frost-the-production-impact-and-why-it-matters) -- TABConf 2024

---

### Cross-Input Signature Aggregation (CISA)

**Optech:** https://bitcoinops.org/en/topics/cross-input-signature-aggregation/
**Status:** Not activated. Research/proposal phase. Taproot was implemented without CISA.

**Key concepts:**
- Aggregates all per-input signatures into a single transaction-wide signature
- P2TR UTXOs with keypath spending (normally 16-vbyte signature per output)
- MuSig-style scriptless multisignature protocols for aggregation
- 36-vbyte outpoints still required per input (limits savings)
- Half aggregation of BIP340 Schnorr signatures (related research)
- Potential incompatibility with adaptor signatures
- DahLIAS as key building block

**Mailing list threads:**

- **DahLIAS (Discrete Logarithm-Based Interactive Aggregate Signatures)** -- April-July 2025, 9+ messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=DahLIAS+aggregate+signatures`
  - Paper: https://eprint.iacr.org/2025/692.pdf
  - Authors: Jonas Nick, Tim Ruffing, Yannick Seurin
  - First interactive aggregate signature scheme with constant-size signatures (64 bytes) on secp256k1. Two communication rounds. Verification "asymptotically twice as fast as half-aggregate Schnorr signatures." Compatible with key tweaking (Taproot commitments, BIP32 derivation). Built on discrete logarithm assumptions only.

**Optech newsletter coverage:** 2019-2025 covering taproot exclusion decision, half aggregation BIP draft, adaptor incompatibility, MuSig1 interplay, and DahLIAS.

**Bitcoin Transcripts (top 5 of 7):**
- [Making Bitcoin More Private with CISA](https://btctranscripts.com/bitcoin-2024/making-bitcoin-more-private-with-cisa) -- Bitcoin 2024
- [Cross-Input Signature Aggregation](https://btctranscripts.com/bitcoin-core-dev-tech/2024-04/cross-input-signature-aggregation) -- Bitcoin Core Dev Tech 2024
- [Signature Aggregation](https://btctranscripts.com/bitcoin-core-dev-tech/2023-09/signature-aggregation) -- Bitcoin Core Dev Tech 2023
- [CISA](https://btctranscripts.com/bitcoin-core-dev-tech/2025-10/cisa) -- Bitcoin Core Dev Tech 2025
- [Post-Quantum CISA: Signature Aggregation for Bitcoin's Future](https://btctranscripts.com/tabconf/2025/post-quantum-cisa:-signature-aggregation-for-bitcoin's-future) -- TABConf 2025

**Cross-references:** Schnorr signatures, MuSig, Adaptor signatures, BLS signatures

---

### Adaptor Signatures

**Optech:** https://bitcoinops.org/en/topics/adaptor-signatures/
**Status:** In active development, particularly for Lightning Network enhancements (PTLC support)

**Key concepts:**
- Auxiliary signature data committing to a hidden value
- Combining adaptor + signature reveals hidden value; combining adaptor + hidden value reveals signature
- BIP340 Schnorr signatures as primary implementation scheme
- Typically combined with multiparty signatures (e.g., MuSig)
- ECDSA adaptors: alternative using 2-of-2 OP_CHECKSIG multisig
- Applications: Coinswaps, PTLCs (Point Time Locked Contracts), payment channels, discreet log contracts, witness asymmetric channels, statechains
- Potential incompatibility with CISA
- Key enabler for replacing HTLCs with PTLCs in Lightning Network

**Mailing list threads:**

- **Glock (Garbled Locks)** -- Aug 2025
  - Uses adaptor signatures as building block. "The fraud proof can literally be a Schnorr signature." Combines with verifiable secret sharing.

**Optech newsletter coverage:** Extensive 2018-2024 covering scriptless Lightning channels, ECDSA adaptor support, PTLC development, statechains, and security analysis.

**Bitcoin Transcripts (1):**
- [Nesting, ROAST, Half Aggregation & Adaptor Signatures](https://btctranscripts.com/chaincode-podcast/nesting-roast-half-aggregation-adaptor-signatures) -- Chaincode Podcast

**Cross-references:** Schnorr signatures, MuSig, PTLCs, Discreet log contracts, Scriptless multisignatures

---

### DLEQ (BIP-374)

**Optech:** https://bitcoinops.org/en/topics/discrete-log-equivalency/
**BIPs:** 374 (DLEQ proofs), 375 (multi-signer silent payments using PSBT)
**Status:** Under active development. BIP374 merged 2025. Critical component for multi-signer silent payment support.

**Key concepts:**
- Proves two elliptic curve points were derived from the same private value
- **PODLE ("poodle"):** Earliest application in JoinMarket -- claim control of a UTXO without public revelation
- Leverages Schnorr signature verification properties
- Secondary generators for creating verifiable proofs
- DLEQ in Silent Payment signing: uses ECDH methodology, prevents signers from including incorrect output addresses. DLEQs shared between signers; private keys never disclosed.
- BIP375: Multi-signer silent payments using PSBT (depends on DLEQ proofs)

**Mailing list threads:**

- Referenced in BIP-352 Silent Payments thread (see Silent Payments section)

**Optech newsletter coverage:** 2020-2025 covering JoinMarket PODLE, LN dual funding, draft BIPs, and BIP374/375 merging.

**Cross-references:** Silent payments, Dual funding, JoinMarket, PSBTs

---

### X-only Public Keys

**Optech:** https://bitcoinops.org/en/topics/x-only-public-keys/
**BIP:** 340 (part of Schnorr specification)
**Status:** Active -- used in Taproot/Segwit v1 and tapscript since November 2021

**Key concepts:**
- secp256k1 elliptic curve over 256-bit finite field
- 32 bytes vs 33 (compressed) or 65 (uncompressed)
- Y-coordinate restriction: keys must use only the allowed y coordinate
- Evenness tiebreaker for y-coordinate selection
- Challenge for covenants modifying taproot witness programs
- Used in BIP340 Schnorr signature specification
- Parity bit retrieval for applications needing full key recovery

**Mailing list threads:**

- **P2SKH thread** -- waxwing/AdamISZ's deep analysis of BIP340 pubkey prefixing: challenge hash is `e = H(R, P, m)` rather than original Schnorr `H(R, m)`.

**Optech newsletter coverage:** 2019-2025 covering tiebreaker discussions, module inclusion, parity bit retrieval, and covenant workarounds.

**Cross-references:** Schnorr signatures, Taproot, BIP340

---

### Silent Payments (BIP-352)

**Optech:** https://bitcoinops.org/en/topics/silent-payments/
**BIPs:** 352 (specification), 375 (PSBT sending), 392 (descriptor format)
**Status:** In active development. BIP352 merged. Hardware wallet support (BitBox02). Multiple implementations.

**Key concepts:**
- Reusable offchain address that generates unique onchain address per payment
- Sender uses their secret key(s) with recipient's public key to derive shared secret via ECDH
- Shared secret generates unique destination address
- Recipients scan blockchain using ECDH with summed input public keys and scan key
- More computationally expensive than traditional UTXO scanning
- Incompatible with collaborative settings like coinjoining (open problem)
- Per-group recipient limits (2,323 per group)
- DLEQ proofs required for multi-signer correctness

**Mailing list threads:**

- **BIP-352 K_max Limiting** -- Feb-April 2026, 4 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=BIP-352+silent+payments+recipients`
  - Sebastian Falbesoner identified performance issues during libsecp256k1 module development. Proposes K_max=1000 limit on per-group recipients sharing identical scan public key. Tracked on bitcoin-core/secp256k1 GitHub issue #1799.

**Optech newsletter coverage:** Extensive 2022-2026 covering initial proposal, BIP352 merge, hardware wallet support, descriptor format (BIP392), PSBT integration, per-group limits, and DNS-based payment instructions.

**Bitcoin Transcripts (top 5 of 8):**
- [Silent Payments](https://btctranscripts.com/bitcoin-explained/silent-payments) -- Bitcoin Explained
- [Silent Payments Part 2](https://btctranscripts.com/bitcoin-explained/silent-payments-part-2) -- Bitcoin Explained
- [Silent Payments and Payjoin](https://btctranscripts.com/bitcoin-research-week-2024/silent-payments-and-payjoin) -- Bitcoin Research Week 2024
- [Silent Payments in Bitcoin Core Dev Tech](https://btctranscripts.com/bitcoin-core-dev-tech/2023-04/2023-04-26-silent-payments) -- Bitcoin Core Dev Tech 2023
- [Silent Payments libsecp](https://btctranscripts.com/bitcoin-core-dev-tech/2024-04/silent-payments-libsecp) -- Bitcoin Core Dev Tech 2024

**Cross-references:** DLEQ (BIP374), Output linking, PSBTs, Bech32m

---

### MAST (Merklized Alternative Script Trees)

**Optech:** https://bitcoinops.org/en/topics/mast/
**BIPs:** 114 (OP_MAST, superseded), 116 (OP_MERKLEBRANCHVERIFY, superseded), 117 (tail call, superseded), 341 (Taproot -- activated form)
**Status:** Activated as part of the taproot soft fork (November 2021). Earlier standalone proposals superseded by Taproot's integrated approach.

**Key concepts:**
- Merkle trees for storing multiple spending conditions
- Selective condition fulfillment without revealing all terms
- **Original meaning:** Merklized Abstract Syntax Trees (Russell O'Connor, 2013)
- **Current meaning:** Merklized Alternative Script Trees (backronym by Anthony Towns)
- Privacy enhancement through hidden contract branches
- Lower fees, larger contracts, improved fungibility

**Optech newsletter coverage:** 2018-2020 covering Taproot optimization, Miniscript upgrade potential, OP_CODESEPARATOR usage, and MAST-vs-alternatives comparisons.

**Cross-references:** Taproot, Tapscript

---

### Segregated Witness (SegWit)

**Optech:** https://bitcoinops.org/en/topics/segregated-witness/
**BIPs:** 141 (specification), 143 (v0 signature verification)
**Status:** Activated August 2017 (block 481,824). Foundation for all subsequent protocol upgrades including Taproot.

**Key concepts:**
- Separates witness (signature) data from transaction data
- Segwit v0 witness programs (P2WPKH, P2WSH)
- Segwit v1 = Taproot (P2TR)
- Witness transaction ID (wtxid) for transaction relay
- Virtual transaction size (vbytes) and weight units
- Fixed transaction malleability
- Block weight limit (4 million weight units)
- Witness discount (signature data counts at 1/4 weight)
- Enabled the Lightning Network

**Optech newsletter coverage:** 2018-2025 covering node syncing, wtxid relay, fee overpayment attacks, and segwit adoption.

**Bitcoin Transcripts (top 5 of 8):**
- [Explaining Segregated Witness](https://btctranscripts.com/bitcoin-explained/explaining-segregated-witness) -- Bitcoin Explained
- [Segregated Witness and Its Impact on Scalability](https://btctranscripts.com/scalingbitcoin/hong-kong-2015/segregated-witness-and-its-impact-on-scalability) -- Scaling Bitcoin Hong Kong 2015
- [Advanced SegWit](https://btctranscripts.com/chaincode-residency/2019-06-18-james-obeirne-advanced-segwit) -- Chaincode Residency 2019
- [SegWit Lessons Learned](https://btctranscripts.com/scalingbitcoin/milan-2016/segwit-lessons-learned) -- Scaling Bitcoin Milan 2016
- [SegWit vBytes Misconceptions](https://btctranscripts.com/tabconf/2022/2022-10-15-segwit-vbytes-misconceptions) -- TABConf 2022

**Cross-references:** Taproot, Bech32, Lightning Network

---

### Bech32 / Bech32m

**Optech:** https://bitcoinops.org/en/topics/bech32/
**BIPs:** 173 (bech32), 350 (bech32m)
**Status:** Fully implemented and widely adopted. Bech32 since 2017 (segwit v0). Bech32m since 2021 (taproot/segwit v1+).

**Key concepts:**
- **Bech32:** Used for segwit v0 (P2WPKH, P2WSH)
- **Bech32m:** Used for segwit v1+ (P2TR / taproot), modified checksum constant
- Error correction: nearly all address typos caught; some typos can be located
- Segwit versions encoded into addresses for forward compatibility
- Length-extension mutation weakness in original bech32 (fixed by bech32m)
- Uppercase encoding in QR codes (more efficient QR representation)
- 32-character alphabet: q p z r y 9 x 8 g f 2 t v d w 0 s 3 j n 5 4 k h c e 6 m u a 7 l

**Mailing list threads:**

- **Human meaningful witness versioning** -- July 2025, 9 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=human+meaningful+witness+versioning`
  - Ethan Heilman proposes mnemonic-based witness version allocation. Greg Maxwell: witness versioning uses 5 bits to keep addresses compact. "A recipient's script is fundamentally none of the sender's business."

**Optech newsletter coverage:** Extensive 2018-2025 covering bech32 sending support series (24 parts), length-extension mutation discovery, bech32m proposal/adoption, QR code optimization, and wallet/service tracking.

**Bitcoin Transcripts (2):**
- [Chaincode Decoded: Bech32m](https://btctranscripts.com/chaincode-podcast/chaincode-decoded-bech32m) -- Chaincode Podcast
- [Greg Maxwell on Bech32 Design](https://btctranscripts.com/greg-maxwell/2017-12-22-bech32-design) -- Greg Maxwell 2017

**Cross-references:** Segregated witness, Taproot, P2WPKH, P2WSH, P2TR

---

### PSBTs (BIP-174/370)

**Optech:** https://bitcoinops.org/en/topics/psbt/
**BIPs:** 174 (v0), 370 (v2), 371 (P2TR fields), 372 (pay-to-contract tweak), 375 (silent payments), 353 (DNSSEC proofs), 328/390/373 (MuSig2 extensions)
**Status:** Active and evolving standard. PSBTv0 widely supported. PSBTv2 gaining adoption.

**Key concepts:**
- Data format for exchanging transaction and signature information between wallets/tools
- Workflow: Creator -> Updater -> Signer(s) -> Combiner -> Finalizer -> Extractor
- Hardware wallet signing support
- BBQr animated QR codes for PSBT transfer
- Merklized PSBTv2 for efficiency
- Extensions for MuSig2, silent payments, taproot, and pay-to-contract

**Mailing list threads:**

- **Blind Relay -- Stateless Encrypted WebSocket Coordination for PSBTs** -- March-April 2026, 7 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=blind+relay+PSBT`
  - Sean Carlin proposes ephemeral, stateless, zero-knowledge WebSocket relay for N-of-M multisig PSBT ceremonies. Client-side AES-GCM-256 encryption, decryption keys in URL fragments. Live at signingroom.io. Solves tradeoff between manual out-of-band transfer (private but high friction) vs stateful servers (convenient but metadata-leaking).

**Optech newsletter coverage:** Extensive 2018-2026 covering initial support, version 2 development, taproot extensions, silent payment integration, MuSig2 fields, BBQr encoding, and TEMPLATEHASH-CSFS-IK support.

**Bitcoin Transcripts (2):**
- [PSBT v3](https://btctranscripts.com/bitcoin-research-week-2024/psbt-v3) -- Bitcoin Research Week 2024
- [Luke Dashjr on SegWit PSBT Vulnerability](https://btctranscripts.com/la-bitdevs/2020-06-18-luke-dashjr-segwit-psbt-vulnerability) -- LA BitDevs 2020

**Cross-references:** Output Script Descriptors, Miniscript, MuSig, Silent payments, Taproot

---

### BIP324 V2 P2P Transport

**Optech:** https://bitcoinops.org/en/topics/v2-p2p-transport/
**BIP:** 324
**Status:** Enabled by default in Bitcoin Core since February 2024 (PR #29347). Active and deployed.

**Key concepts:**
- Encrypted node-to-node communication (replaces plaintext P2P)
- **ElligatorSwift:** Connection establishment technique (indistinguishable from random bytes)
- **HKDF:** Cryptographic key derivation function used in protocol
- Decoy packets: padding to resist traffic analysis
- Command aliasing: frequent messages mapped to shorter byte sequences for bandwidth savings
- Traffic shaping considerations for network privacy
- Supersedes BIP151 (earlier encryption proposal)

**Optech newsletter coverage:** 2018-2026 covering BIP151 origins, ElligatorSwift, encryption routines, Bitcoin Core integration, Rust Bitcoin support, traffic shaping, and light client proxy.

**Bitcoin Transcripts (1):**
- [Code Review and BIP324](https://btctranscripts.com/the-bitcoin-development-podcast/code-review-and-bip324) -- The Bitcoin Development Podcast

**Cross-references:** BIP151, Countersign, Quantum resistance

---

### Quantum Resistance

**Optech:** https://bitcoinops.org/en/topics/quantum-resistance/
**BIP:** 360 (P2QRH proposal)
**Status:** In development/research phase. No activation yet.

**Key concepts:**
- **SHA256/RIPEMD160:** Grover's algorithm reduces security to square root. SHA256 128-bit post-quantum.
- **ECDSA/Schnorr:** Vulnerable to Shor's algorithm (complete security elimination). Identical risk for both schemes.
- Post-quantum signature schemes: SPHINCS+, SLH-DSA, Falcon, SHRINCS, SHRIMPS
- Hash-based signatures: Lamport, Winternitz, Guy Fawkes
- Commit/reveal post-quantum recovery schemes
- Cryptographic algorithm agility debate
- BIP151: NewHope quantum-resistant key exchange
- Noise Protocol (Lightning) ECDSA dependency

**Mailing list threads:**

- **Taproot post-quantum security** -- July-Aug 2025, 3 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=taproot+post-quantum+script-path`
  - Tim Ruffing proves script-path spends require at least 2^81 SHA256 evaluations for quantum attack. Below 2^128 post-quantum threshold but adequate given Bitcoin's existing ~2^96 SHA256/year assumption. Justifies two-stage softfork approach.
  - Ethan Heilman: "quantum secure output + quantum vulnerable signature --> Vulnerable only to short-exposure attacks."

- **Revisiting secp256r1** -- conduition argues post-quantum may overtake P256 timeline, suggests investigating "WebAuthn's post-quantum signature formats."

**Optech newsletter coverage:** Extensive 2018-2026 covering SHRIMPS, SLH-DSA, Falcon, BHT algorithm, hash-based signatures, commit/reveal recovery, Winternitz via OP_CAT, and Hourglass V2.

**Cross-references:** Taproot, Version 2 P2P Transport, HTLCs

---

### Scriptless Multisignatures

**Optech:** https://bitcoinops.org/en/topics/multisignature/
**Status:** Active research and implementation. MuSig2 (BIP327) in production.

**Key concepts:**
- Single public key + single signature onchain regardless of participant count
- Works with ECDSA (harder) but much easier with Schnorr signatures
- 2pECDSA / Two-Party ECDSA: specific two-party implementation
- Script opcodes replaced: OP_CHECKMULTISIG, OP_CHECKMULTISIGVERIFY, OP_CHECKSIGADD
- Privacy: transactions indistinguishable from single-signer transactions

**Optech newsletter coverage:** 2018-2023 covering fast ECDSA papers, scriptless Lightning channels, nonce challenges, adaptor support, and MuSig2 assignment.

**Cross-references:** MuSig, Adaptor signatures, Threshold signatures, Schnorr signatures

---

### secp256k1 Library & Formal Verification

**MIM:** https://secp256k1.magicinternetmath.com/

**Mailing list threads:**

- **Formal verification of secp256k1 modular scalar multiplication** -- April 2026
  - Search: `https://gnusha.org/pi/bitcoindev/?q=formal+verification+secp256k1`
  - Machine-checked proof that secp256k1_scalar_mul computes `r = a * b mod N` correctly across all representable inputs. ~300 lines C code verified, ~6,400 lines Rocq proof code (21:1 ratio). Used Verified Software Toolchain (VST) on 64-bit fallback. Discovered missing `mod 2^256` spec error during development. Funded by OpenSats.

- **libsecp256k1 v0.7.0 and v0.7.1** -- July 2025, Jan 2026
  - Search: `https://gnusha.org/pi/bitcoindev/?q=libsecp256k1+released`
  - v0.7.0: Static context objects now const, removed deprecated privkey aliases, CMake officially supported.
  - v0.7.1: Minor security improvement, new test framework.
  - Release history: v0.2.0 (Dec 2022) through v0.7.1 (Jan 2026) -- 9 releases total.

- **Revisiting secp256r1 signatures** -- July-Aug 2025, 5 messages
  - Search: `https://gnusha.org/pi/bitcoindev/?q=revisiting+secp256r1+signatures`
  - Josh Doman proposes P256 support for hardware enclave access (Apple Secure Enclave, Android TEE). P256 validation ~2-3x slower. Also needs CSFS and CAT opcodes for passkey wallets.

---

## Additional Mailing List Threads (Privacy & Coordination)

### Shielded CSV -- Private Client-Side Validation
- **Date:** Sep 2024, 4 messages
- Search: `https://gnusha.org/pi/bitcoindev/?q=shielded+CSV+client-side+validation`
- Jonas Nick (with Liam Eagen & Robin Linus): Proof-Carrying Data (recursive zkSNARKs) for full transaction graph privacy. 64 bytes on-chain per transaction. 100 tx/sec claimed throughput. Users perform only one Schnorr signature verification per nullifier.

### Sybil Resistance in Coinjoin Implementations
- **Date:** May-June 2025, 4 messages
- Search: `https://gnusha.org/pi/bitcoindev/?q=sybil+resistance+coinjoin`
- Comparative analysis: JoinStr > JoinMarket > WabiSabi. waxwing/AdamISZ: effective sybil defense requires superlinear cost scaling. Fidelity bonds have "privacy headache from public utxo announcement, and expense."

### Proof-of-Activity Reclamation (PoAR)
- **Date:** July 2025, 8 messages
- Search: `https://gnusha.org/pi/bitcoindev/?q=proof+activity+reclamation`
- Proposes recycling coins inactive 20+ years. Peter Todd: "from an economic point of view redistributing genuinely lost coins, and creating coins out of thin air, is essentially the same thing."

---

## Key Figures Across Sources

| Person | Contributions |
|--------|--------------|
| **waxwing/AdamISZ** | Schnorr embedding, DahLIAS, P2SKH pubkey analysis, coinjoin sybil resistance, post-quantum |
| **Greg Maxwell** | Grinding rates, witness versioning philosophy, multisig compatibility, security analysis |
| **Tim Ruffing** | DahLIAS, ChillDKG, libsecp256k1, Taproot post-quantum proof |
| **Jonas Nick** | DahLIAS, ChillDKG, Shielded CSV, secp256k1lab |
| **Antoine Riard** | Lightning vulnerabilities (CVE-2025-27586), garbled circuits, Shielded CSV critique |
| **Ethan Heilman** | RIPEMD-160 collisions, witness versioning, post-quantum output-vs-signature framework |
| **conduition** | secp256r1 skepticism, witness versioning, post-quantum advocacy |
| **Andrew Poelstra** | Schnorr embedding constraints, R-value analysis |

---

---

## bitcoindev Mailing List Deep Archive

Historical threads from the bitcoindev mailing list (gnusha.org/pi/bitcoindev/), sorted by date (oldest first). These represent the core technical discourse around Schnorr signatures, Taproot development, MuSig/FROST threshold schemes, ECDSA malleability fixes, and secp256k1 library development.

- **[Public key and signature malleability](https://gnusha.org/pi/bitcoindev/5084436F.80706@justmoon.de/T/#t)** -- 2012-10 (6 messages) -- Early analysis of ECDSA malleability in Bitcoin
- **[WebCryto standard to support secp256r1 but not secp256k1](https://gnusha.org/pi/bitcoindev/CAKaEYhLH+5E0cpF1NN4VOG0Rpg/)** -- 2013-05 (2 messages) -- Push for secp256k1 in web standards
- **[Stealth Addresses](https://gnusha.org/pi/bitcoindev/20140114121051.GA2583@savin/T/#t)** -- 2014-01 (68 messages) -- Peter Todd's stealth address proposal; precursor to silent payments
- **[Malleability and MtGox's announcement](https://gnusha.org/pi/bitcoindev/CAAS2fgR9D0Vzp+Yx+azLhrPgZmynOy9-g0Kx/)** -- 2014-02 (9 messages) -- Transaction malleability analysis after Mt. Gox collapse
- **[[RFC] [BIP proposal] Dealing with malleability](https://gnusha.org/pi/bitcoindev/CAPg+sBizBm2MX2xFWOt7maT-DZirVDOPnOCH/)** -- 2014-02 (37 messages) -- Formal malleability fix proposals, leading eventually to SegWit
- **[[BIP] Normalized Transaction IDs](https://gnusha.org/pi/bitcoindev/CABHVRKSSCX8VS=T-bim_rw6VMJP-hnUi8AzL/)** -- 2015-05 (27 messages) -- Alternative malleability fix via normalized txids
- **[Per-block non-interactive Schnorr signature aggregation](https://gnusha.org/pi/bitcoindev/CAKEeUhh3Rj3Dh8ab5FFR6dGKc2/)** -- 2017-05 (4 messages) -- First Schnorr aggregation proposal for Bitcoin blocks
- **[Fwd: [Mimblewimble] Lightning in Scriptless Scripts](https://gnusha.org/pi/bitcoindev/CABaSBaw5+uVpRT=KtZwB2-pE4W/)** -- 2017-03 (1 message) -- Andrew Poelstra's scriptless scripts concept, enabling adaptor signatures
- **[Taproot: Privacy preserving switchable scripting](https://gnusha.org/pi/bitcoindev/?t=20180209074320)** -- 2018-01 (23 messages) -- Greg Maxwell's original Taproot proposal
- **[Graftroot: Private and efficient surrogate scripts under the taproot assumption](https://gnusha.org/pi/bitcoindev/?t=20180209074320)** -- 2018-02 (8 messages) -- Greg Maxwell's Graftroot extension to Taproot
- **[Soft-forks and schnorr signature aggregation](https://gnusha.org/pi/bitcoindev/?t=20180501000000)** -- 2018-03 (5 messages) -- Deploying Schnorr aggregation via soft fork
- **[Schnorr signatures BIP](https://gnusha.org/pi/bitcoindev/?t=20180711182715)** -- 2018-07 (52 messages) -- Core development of BIP-340 Schnorr signature specification
- **[Multisignature for bip-schnorr](https://gnusha.org/pi/bitcoindev/?t=20180914180042)** -- 2018-09 (5 messages) -- MuSig design for Schnorr-based multisig
- **[Schnorr and taproot (etc) upgrade](https://gnusha.org/pi/bitcoindev/?t=20190101000000)** -- 2018-12 (6 messages) -- Unified Schnorr + Taproot upgrade path
- **[Taproot proposal](https://gnusha.org/pi/bitcoindev/?t=20190601000000)** -- 2019-05 (16 messages) -- Formal Taproot BIP proposal (BIPs 340-342)
- **[32-byte public keys in Schnorr and Taproot](https://gnusha.org/pi/bitcoindev/?t=20191003103355)** -- 2019-08 (3 messages) -- Decision to use x-only 32-byte public keys
- **[bip-tapscript resource limits](https://gnusha.org/pi/bitcoindev/?t=20191003103355)** -- 2019-09 (1 message) -- Defining resource limits for tapscript execution
- **[Online Socratic on MuSig2 and biweekly secp256k1 IRC meeting](https://gnusha.org/pi/bitcoindev/tfxUTyS_9875NcUhUCRoQMGnV35/)** -- 2022-07 (1 message) -- MuSig2 review and secp256k1 library development
- **[BIP Draft: ChillDKG: Distributed Key Generation for FROST](https://gnusha.org/pi/bitcoindev/7084f935-0201-4909-99ff-c76f83572a7c@gmail.com/)** -- 2024-07 (3 messages) -- Distributed key generation protocol for FROST threshold signing
- **[BIP Draft: FROST Signing](https://gnusha.org/pi/bitcoindev/740e2584-5b6c-47f6-832e-76928bf613efn@googlegroups.com/)** -- 2024-07 (1 message) -- BIP draft for FROST threshold signature scheme

---

## BitcoinTalk Deep Archive

Historical community discussions from BitcoinTalk.org, sorted by engagement (reply count). Historically significant threads by early contributors are marked with a dagger (+).

- **[Pollard's kangaroo ECDLP solver](https://bitcointalk.org/index.php?topic=5244940.0)** -- Jean_Luc (2,928 replies, 63,631 views)
- **[Taproot proposal](https://bitcointalk.org/index.php?topic=5140134.0)** -- gmaxwell (488 replies, 12,380 views)
- **[lightweight database, for brute force using publickeys-32Mk =3.81MB(secp256k1)](https://bitcointalk.org/index.php?topic=5475626.0)** -- mcdouglasx (201 replies, 2,871 views)
- **[[ANN] Armory Multi-Sig with Simulfunding [BOUNTY 0.03 per bug]](https://bitcointalk.org/index.php?topic=607046.0)** -- etotheipi (155 replies, 16,347 views)
- **[Rule 30 automaton as hash function](https://bitcointalk.org/index.php?topic=698460.0)** -- Anders (154 replies, 10,694 views)
- **[MtGox blames Bitcoin protocol problem for BTC withdrawal issue](https://bitcointalk.org/index.php?topic=458076.0)** -- underhood (138 replies, 15,297 views)
- **[Bad signatures leading to 55.82152538 BTC theft (so far)](https://bitcointalk.org/index.php?topic=271486.0)** -- BurtW (136 replies, 65,305 views)
- **[Stats on malled transactions](https://bitcointalk.org/index.php?topic=459678.0)** -- Jan (130 replies, 17,427 views)
- **[PULL request #748 : Pay-to-script-hash (OP_EVAL replacement)](https://bitcointalk.org/index.php?topic=56969.0)** -- Gavin Andresen (113 replies, 12,740 views)
- **[What are the chances of an address collision? and what happens when it does?](https://bitcointalk.org/index.php?topic=104461.0)** -- kokojie (90 replies, 22,480 views)
- **[Bitcoin private key/wallet.dat data recovery tool!](https://bitcointalk.org/index.php?topic=25091.0)** -- makomk (85 replies, 69,175 views)
- **[Segwit is a 51% attack on Bitcoin](https://bitcointalk.org/index.php?topic=2580331.0)** -- ir.hn (76 replies, 974 views)
- **[BIP 322 draft design and improvement thread](https://bitcointalk.org/index.php?topic=5408898.0)** -- NotATether (63 replies, 1,182 views)
- **[Theoretical minimum # of logic operations to perform privkey->pubkey(secp256k1)](https://bitcointalk.org/index.php?topic=5296037.0)** -- hakabit (55 replies, 1,383 views)
- **[The High-Value-Hash Highway](https://bitcointalk.org/index.php?topic=98986.0)** -- socrates1024 (54 replies, 9,041 views)
- **[Nonce k and k +1 (ECDSA SIGNATURE)](https://bitcointalk.org/index.php?topic=5317743.0)** -- bytcoin (49 replies, 2,498 views)
- +**[Speeding up signature verification](https://bitcointalk.org/index.php?topic=3238.0)** -- Hal Finney (38 replies, 24,068 views) -- *early optimization work on ECDSA verification by Hal Finney*
- +**[secp256k1](https://bitcointalk.org/index.php?topic=2699.0)** -- Hal Finney (27 replies, 29,387 views) -- *Hal Finney's foundational discussion of Bitcoin's elliptic curve choice*
- +**[why did bitcoin choose secp256k1 over secp256r1?](https://bitcointalk.org/index.php?topic=151120.0)** -- behindtext (30 replies, 19,427 views)

## Stacker News Deep Archive

Community discussions from Stacker News (stacker.news), sorted by sats (community upvotes). Covers Schnorr signatures, Taproot, MuSig/FROST, and SegWit.

- **[Tweet // Next Gen Multisigs: FROST and Why We Need ROAST](https://stacker.news/items/82358)** -- utxoclub (31,300 sats, 0 comments)
- **[Taproot and MuSig2 recap](https://stacker.news/items/166394)** -- Rsync25 (8,688 sats, 5 comments)
- **[Taproot Channel Transactions](https://stacker.news/items/169437)** -- Rsync25 (5,110 sats, 2 comments)
- **[Legacy, SegWit or Native SegWit?](https://stacker.news/items/179732)** -- satdesigner (4,573 sats, 13 comments)
- **[Munstr: MuSig + Nostr](https://stacker.news/items/172217)** -- lpop4254 (3,270 sats, 3 comments)
- **[Understanding Taproot Assets Protocol](https://stacker.news/items/191362)** -- Rsync25 (2,973 sats, 0 comments)
- **[Segwit (including Taproot) has reached 90% adoption](https://stacker.news/items/317141)** -- kristapsk (2,919 sats, 6 comments)
- **[Schnorr Signature Explained with Illustrations and Code](https://stacker.news/items/745456)** -- BTCillustrated (2,642 sats, 0 comments)
- **[Can a Non-Segwit Miner mine segwit transactions?](https://stacker.news/items/311853)** -- Murch (2,159 sats, 0 comments)
- **[Segwit Address Explained (Bech32)](https://stacker.news/items/887701)** -- bitcoin_devs (2,038 sats, 9 comments)

---

## Sources

### Stacker News
- **Site:** https://stacker.news/
- **Topics:** Schnorr signatures, Taproot, MuSig/MuSig2, FROST, SegWit, CISA

### Mailing List
- **Archive:** https://gnusha.org/pi/bitcoindev/
- **File:** `bitcoindev-archive/raw/05-signatures-lightning-misc.md`
- **Threads covered:** 19 threads (March 2024 -- April 2026)

### Bitcoin Optech
- **Site:** https://bitcoinops.org/
- **File:** `bitcoindev-archive/raw/optech-signatures-crypto.md`
- **Topics covered:** 17 topic pages with full newsletter indexes

### Bitcoin Transcripts
- **Site:** https://btctranscripts.com/
- **Topics covered:** 12 topics with 82+ transcripts from conferences, podcasts, dev tech sessions, and workshops (Schnorr: 15, Taproot: 29, Tapscript: 2, MuSig: 5, FROST: 5, CISA: 7, Adaptor: 1, Silent Payments: 8, SegWit: 8, Bech32: 2, PSBTs: 2, BIP324: 1)

### Delving Bitcoin (delvingbitcoin.org)

| Thread | Posts | Views | URL |
|--------|-------|-------|-----|
| Silent Payments: Light Client Protocol | 16 | 1,892 | https://delvingbitcoin.org/t/silent-payments-light-client-protocol/891 |
| State minimization in MuSig2 signing sessions | 10 | 1,350 | https://delvingbitcoin.org/t/state-minimization-in-musig2-signing-sessions/626 |
| CISA and Privacy | 8 | 1,188 | https://delvingbitcoin.org/t/cisa-and-privacy/824 |
| How many nonce reuse before exposing your Musig2 private key? | 5 | 1,045 | https://delvingbitcoin.org/t/how-many-nonce-reuse-before-exposing-your-musig2-private-key/217 |
| Untraceable Taprootized Atomic Swaps | 3 | 850 | https://delvingbitcoin.org/t/untraceable-taprootized-atomic-swaps/458 |
| Deploying new taproot leaf versions | 2 | 758 | https://delvingbitcoin.org/t/deploying-new-taproot-leaf-versions/406 |
| BIP352: PSBT support | 30 | 2,187 | https://delvingbitcoin.org/t/bip352-psbt-support/877 |
| Optimal Threshold Signatures in Bitcoin | 4 | 362 | https://delvingbitcoin.org/t/optimal-threshold-signatures-in-bitcoin/2023 |

### MIM Courses
- **secp256k1:** https://secp256k1.magicinternetmath.com/
