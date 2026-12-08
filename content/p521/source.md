# P-521: Research Brief

*Dec 6, 2026 · Brian Hirschfield*

Interactive companion: the [P-521 Curve Explorer](/content/p521-explorer) plots the curve over the reals, small prime fields and full size, with exact coordinates on hover.

P-521 is NIST's largest prime-field elliptic curve, rated at 256-bit security, and its published parameters check out. Its seed origin was solved in October 2026, leaving only the base point unexplained. It became newly relevant on December 1–2, 2026, when an NSA advisory told operators to inventory every elliptic curve other than P-384 and P-521.

A 512-bit version of Bitcoin's y² = x³ + 7 is not a better option: over 2^512 − 569 it is supersingular and weak, and the sound alternative over 2^512 − 521577 trails P-521 on twist security, structure and standardisation.

## The curve

Every parameter in [NIST SP 800-186](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-186.pdf) §3.2.1.5 (February 2023) was rechecked with an independent script on 2026-12-06; all checks passed.

```
E:  y² = x³ − 3x + b  (mod p),    p = 2^521 − 1
```

Reduction modulo the Mersenne prime is one addition: a product A = A1 · 2^521 + A0 reduces to (A0 + A1) mod p (SP 800-186 §G.1.4).

| Property | Value | Verified |
| --- | --- | --- |
| Field prime p | 2^521 − 1 (Mersenne), 521 bits | prime |
| Group order n | 521-bit prime, cofactor h = 1 | prime; n·G = point at infinity |
| Trace p + 1 − n | 0x5ae79787…79bf7 (260 bits) | matches NIST's printed value; within Hasse bound |
| Coefficient a | −3 | speeds up point doubling |
| Coefficient b | 0x051953eb…6b503f00 | b²·c ≡ −27 mod p |
| Hash expansion of seed | SHA-1, v = 3, w = 40 bits | reproduces NIST's c exactly |
| Base point G | x = 0xc6858e06…, y = 0x11839296… | lies on the curve |
| Twist order | 5 · 7 · 69697531 · 635884237 · (461-bit prime) | factorisation confirmed; twist attacks cost about 2^230 |
| Pollard rho cost | about 2^260 group operations | computed from n |
| Anomalous / MOV | n ≠ p; embedding degree > 2000 | no shortcut attack |
| Sizes | 66-byte field elements, 132-byte raw signature | — |
| Other names | secp521r1 (SEC 2), OID 1.3.132.0.35 | — |

JOSE's ES512 means ECDSA on P-521 with SHA-512; the "512" is the hash, not the curve. Go's acme library once used the wrong curve for ES512 ([fix](https://go.googlesource.com/crypto/+/2b0eeecfe7b67ec0fa096091d2fe37e8fd4db78c%5E%21/)).

## Seed origin

P-521's seed `D09E8800291CB85396CC6717393284AAA0DA64BA` is the 1,136th 20-byte output of C's `lrand48` generator, seeded with the Unix time 1997-08-08 01:12:04 UTC (871002724). This brief's script reproduced that independently: candidate 1,136 matches byte for byte, and no other candidate in the run does.

- **Old story:** Jerry Solinas hashed a passphrase. Anthropic's Frontier Red Team [showed on 2026-10-16](https://www.anthropic.com/research/ecdsa-curve-origins) that the seeds of P-192, P-224, P-256, P-384 and P-521 are not hash outputs at all.
- **Recipe:** `srand48(t)`, then each seed byte is `lrand48() >> 23`, 20 bytes per candidate. The published seed is one candidate from the run.
- **Still unexplained:** how the P-224, P-256, P-384 and P-521 base points were chosen, and why some valid earlier candidates were skipped for other curves.
- **Meaning:** this is not an attack on the curve. It narrows the long-standing [SafeCurves](https://safecurves.cr.yp.to/rigid.html) "unexplained seed" objection to the base point alone.

NIST's verification procedure (SP 800-186 §C.3.2) proves only that b came from the seed. It says nothing about where the seed came from, which is the gap the October 2026 work closed.

## Implementation bugs

P-521's odd 521-bit size, which does not fill 64-bit words evenly, is a recurring source of nonce and timing bugs.

| CVE | Software | What went wrong |
| --- | --- | --- |
| [CVE-2024-31497](https://seclists.org/oss-sec/2024/q2/122) | PuTTY 0.68–0.80 (also FileZilla, WinSCP, TortoiseGit) | Top 9 bits of every P-521 nonce were zero; about 60 signatures recover the key. Fixed in 0.81; earlier-used keys must be replaced. |
| [CVE-2024-13176](https://www.rapid7.com/db/vulnerabilities/alma_linux-cve-2024-13176/) | OpenSSL 3.0–3.4 FIPS modules (per Rapid7) | Listed as affecting P-521, low severity; details not confirmed here. |
| [CVE-2023-6135](https://bugzilla.mozilla.org/show_bug.cgi?id=1853908) | Mozilla NSS | Minerva timing leak on P-384/P-521; short signatures occur about 1 in 4 on P-521 vs 1 in 512 on P-256. |
| [CVE-2020-12400](https://bugzilla.mozilla.org/show_bug.cgi?id=1623116) | Mozilla NSS | Side channel from binary-GCD modular inversion on P-384/P-521. |
| [CVE-2019-6486](https://pkg.go.dev/vuln/GO-2022-0217) | Go `crypto/elliptic` | CPU denial of service on P-521/P-384; key recovery if an ECDH key is reused. |

## Standards and deployment

P-521 is fully standardised but rarely used: browsers dropped it from defaults, and NSA's suites have long preferred P-384.

| Context | P-521 status |
| --- | --- |
| NIST SP 800-186 / FIPS 186-5 | Approved for ECDSA and EC key establishment; the only NIST prime curve at 256-bit security |
| Chrome / BoringSSL | Removed from default TLS curves ([commit](https://boringssl.googlesource.com/boringssl.git/+/76bb1411acf5cf6935586182a3a037d372ed1636)); code left in place |
| Firefox | Telemetry showed 8 P-521 handshakes in 1.67 billion ([bug 1128792](https://bugzilla.mozilla.org/show_bug.cgi?id=1128792)) |
| NSA CNSA 1.0 and 2.0 | ECDH and ECDSA restricted to P-384; CNSSP-15 did not permit P-521 ([CNSA](https://en.wikipedia.org/wiki/Commercial_National_Security_Algorithm_Suite), [FAQ](https://people.tamu.edu/~jml/CNSA-Suite-and-Quantum-Computing-FAQ.pdf)) |
| IETF hybrid PQ groups (RFC 10024, per secondary sources) | X25519MLKEM768, SecP256r1MLKEM768, SecP384r1MLKEM1024; no P-521 hybrid |
| JOSE / COSE | ES512 = ECDSA P-521 + SHA-512 |

The December 2026 NSA advisory's "P-384 or P-521" wording is notable given that NSA's own suites never approved P-521.

## Quantum cost

P-521 offers no lasting protection against a large quantum computer; breaking it needs roughly twice the logical qubits of P-256.

| Estimate | Logical qubits for P-521 |
| --- | --- |
| [Roetteler, Naehrig, Svore, Lauter (2017)](https://eprint.iacr.org/2017/598) | about 4,719 by its formula 9n + 2⌈log2 n⌉ + 10 (a 2026 comparison table lists 4,727) |
| [Häner et al. (2020)](https://arxiv.org/pdf/2001.09580) | about 4,258 |
| [arXiv 2604.02311 (2026)](https://arxiv.org/html/2604.02311v1) | about 2,662 for the modular-inversion component only, not the full attack |

## December 2026: the NSA advisory and its fallout

If the suspicion about 256-bit curves is right, P-384 and P-521 are the classical curves still standing; no public result shows a break of any curve. The advisory text itself could not be retrieved (nsa.gov and media.defense.gov refused automated access), so its wording below is quoted from secondary coverage.

| Date | Event |
| --- | --- |
| Dec 4, 2026 | [Bruce Schneier](https://www.schneier.com/blog/archives/2026/12/nsa-urging-transition-to-post-quantum-cryptography.html) said a reliable source told him P-256 had been broken, without technical details. UK NCSC confirmed a discovery affecting algorithms in use, unnamed ([The Record](https://therecord.media/uk-cryptography-cyber-encryption)). |
| Dec 3, 2026 | Chrome announced it will stop trusting ECDSA P-256 certificate-authority keys from March 15, 2027 ([Google](https://blog.google/security/keeping-https-connections-safe-in-chrome/), [BleepingComputer](https://bleepingcomputer.com/news/security/google-chrome-to-block-ecdsa-p-256-ca-certs-amid-cryptography-warnings)). |
| Dec 3, 2026 | The Bitcoin Security Consortium said "No public result demonstrates a practical attack on secp256k1, and nothing in the public statements implicates SHA-256" ([Bitcoin Magazine](https://bitcoinmagazine.com/news/bitcoin-security-consortium-valsorda)). Nine Bitcoin developers made post-quantum signatures their top priority, with proposals due by end of January ([Crypto Briefing](https://cryptobriefing.com/nsa-encryption-warning-bitcoin/) names SHRINCS as the lead candidate). |
| Dec 2, 2026 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) read the advisory as saying 256-bit curves (P-256, X25519, Ed25519) "are likely broken or significantly weaker than we thought", probably by a classical attack. Rob Joyce, Nadim Kobeissi and others dispute that reading ([CSA Labs](https://labs.cloudsecurityalliance.org/research/csa-research-note-nsa-immediate-pqc-directive-private-disclo/)). |
| Dec 1–2, 2026 | NSA advisory "Immediate Actions to Push Toward Post-Quantum" told operators to inventory "elliptic curves other than P-384 or P-521 for ECDH or ECDSA", plus EdDSA, and pointed to RSA-3072 or P-384 for roots of trust ([CSO Online](https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html), [TNW](https://thenextweb.com/news/nsa-encryption-guidance-elliptic-curves-rsa-bitcoin), [DEV analysis](https://dev.to/jamilxt/nsas-post-quantum-advisory-six-steps-and-one-catch-39hi)). |

Being outside that inventory list is not an endorsement: it means "not flagged for priority replacement now". P-384 and P-521 remain quantum-vulnerable, and the advisory's whole point is migration to ML-KEM and ML-DSA. Bitcoin's secp256k1 falls inside the advisory's "flag it" set by implication only; no government statement names it.

## Why there is no 512-bit Mersenne curve

No 512-bit Mersenne prime exists, so a P-521-style curve at exactly 512 bits is impossible. 2^n − 1 can only be prime when n is prime, and 512 = 2^9.

```
2^512 − 1 = (2^256 − 1)(2^256 + 1) = 3 · 5 · 17 · 257 · 65537 · F5 · F6 · F7 · F8
```

Here F_k = 2^(2^k) + 1 are the Fermat numbers, all completely factored (F8 in 1980). The Mersenne primes nearest 512 bits are 2^127 − 1, 2^521 − 1 and 2^607 − 1, which is why NIST jumped from P-384 to P-521.

A composite modulus breaks the curve in two ways:

- **Point addition fails.** The slope needs an inverse mod N, which does not exist when the denominator shares a factor with N (3 has no inverse mod 2^512 − 1). Lenstra's ECM factoring method is built on exactly this failure.
- **Security collapses.** By the Chinese Remainder Theorem the group splits into one curve per prime factor. An attacker solves each small piece and recombines, so security comes from the largest prime factor, not from N's size.

SP 800-186 §C.1 requires the field to be GF(p) with p prime, or GF(2^m). The practical 512-bit route is a pseudo-Mersenne prime 2^512 − c; the largest prime below 2^512 is 2^512 − 569 (computed).

## y² = x³ + 7 over 2^512 − 569 is supersingular

Bitcoin's equation over p = 2^512 − 569 is cryptographically weaker than secp256k1: the curve is supersingular, with embedding degree 2.

| Check | Result |
| --- | --- |
| p = 2^512 − 569 prime | yes |
| p mod 3 | 2 (secp256k1's p mod 3 = 1) |
| (p + 1)·P = point at infinity, 5 random points | yes, every one |
| p² ≡ 1 mod (p + 1) | yes: embedding degree 2 |
| Small factors of p + 1 | 2³ · 3 · 13 · (504-bit composite) |

When p ≡ 2 mod 3, cubing is a bijection on GF(p): each y gives exactly one x with x³ = y² − 7, so #E = p + 1 for every constant b. Exhaustive counts on toy primes 11, 17, 23, 29 and 41 confirm this.

The MOV / Frey–Rück attack moves the discrete log into the multiplicative group of GF(p²), a ~1024-bit field where subexponential index-calculus applies. A rough estimate is around 80-bit security, well below secp256k1's ~128 (not run through a key-size estimator). The curve also loses the GLV endomorphism, which needs p ≡ 1 mod 3.

The equation alone does not make secp256k1 safe; the prime matters as much.

## C512 vs P-521

A sound 512-bit version of Bitcoin's curve exists, but P-521 beats it on twist security, structure and standardisation, while C512 wins only on engineering. C512 here means y² = x³ + 7 over p = 2^512 − 521577: the first 2^512 − c (c < 3,000,000; 780 candidate primes with p ≡ 1 mod 3) whose curve order is prime.

| Dimension | C512 | P-521 | Edge |
| --- | --- | --- | --- |
| Group order | 512-bit prime, cofactor 1 | 521-bit prime, cofactor 1 | tie |
| Classical rho cost | about 2^255.0 (order-6 automorphisms give a √6 speed-up) | about 2^260.3 (negation only) | P-521, by ~5 bits |
| Twist order | 3 · 1225666333 · (481-bit composite) | 5 · 7 · 69697531 · 635884237 · (461-bit prime) | P-521 |
| Twist rho cost | at least 2^120 (largest factor ≥ 241 bits; exact split unknown) | about 2^230 | P-521 |
| CM discriminant | D = −3, like every j = 0 curve | large (not listed by SafeCurves) | P-521 |
| SafeCurves disc criterion (\|D\| > 2^100) | would fail, as secp256k1 does | P-521 not listed; NIST P-224/256/384 pass | P-521 |
| Embedding degree | > 100 checked; not anomalous | > 2000; not anomalous | tie |
| Quantum (Roetteler logical qubits) | 4,636 | 4,719 (about 5.7% more gates) | tie |
| Field arithmetic | 8 × 64-bit limbs exactly; reduce by multiplying the high half by 521577 | 9 limbs; reduce by plain addition | split |
| Scalar multiplication | GLV endomorphism, roughly 1.3–1.5× faster (estimate) | a = −3 doubling, no GLV | C512 |
| Nonce and hash fit | SHA-512 is exactly 512 bits; mod-N bias about 2^−255 | SHA-512 is 9 bits short of n (the PuTTY CVE-2024-31497 root cause) | C512 |
| Rigidity | search rule set after the search; smallest b with prime order is 3, not 7; no base-point rule | seed explained (lrand48, 1997); base point unexplained | neither clean |
| Standards and ecosystem | none | FIPS 186-5, SEC 2, TLS, SSH, JOSE, HSMs; not among the curves the Dec 2026 NSA advisory says to flag | P-521 |
| Structural hedge vs secp256k1 | same CM-by-ℤ[ω] structure | unrelated structure | P-521 |

C512 implementations would have to validate that every received point, including x-only inputs, lies on the curve; P-521's stronger twist is far more forgiving. Performance figures are estimates, not benchmarks.

## What this means for Bitcoin

Neither a 512-bit x³ + 7 curve nor P-521 is a good path for Bitcoin; hash-based post-quantum signatures address the real threat and a bigger curve does not.

- **No quantum benefit.** Shor's algorithm scales polynomially: about 4,600–4,700 logical qubits at 512–521 bits versus roughly 2,100–2,300 at 256 bits, and about 9× the gates. That buys a few years at most.
- **A poor classical hedge.** No public attack on secp256k1 exists, and ~128-bit security is ample. If a structural weakness in secp256k1 were found, C512 would likely inherit it, since it keeps the same D = −3 structure. P-521 would hedge both size-based and structure-based attacks.
- **Costs (estimates).** Signatures 64 → 128 bytes, x-only keys 32 → 64 bytes, verification roughly 6–8× slower. BIP340's 32-byte SHA-256 hashes and the sighash would also need widening to reach 256-bit security.
- **Ecosystem work.** A new output type by soft fork, a rewritten and re-audited libsecp256k1, hardware-wallet firmware, a new BIP32 derivation, and re-specified MuSig2, FROST, adaptor signatures and Taproot tweaks.
- **Migration.** Coins with exposed secp256k1 keys stay at risk until moved: the full coordination cost of a post-quantum migration, with no post-quantum gain.

If a classical hedge were ever wanted, P-521 is the better of the two: standardised, structurally unrelated to secp256k1, and outside the curves the Dec 2026 NSA advisory asks operators to flag (which is not an endorsement; it remains quantum-vulnerable).

## Why SafeCurves matters

SafeCurves (Bernstein and Lange) made "is this curve hard to use safely?" a property of the curve, not just "is the discrete log hard?". It scores curves on discrete-log hardness (field, equation, rho, transfer attacks, CM discriminant) and on implementation safety (rigidity, twist security, Montgomery ladder, complete addition, indistinguishability).

**Why it carries weight**

- Most real ECC failures are implementation failures: biased nonces, twist and invalid-curve attacks, timing leaks, missing point checks.
- Its rigidity criterion arrived with the 2013 Dual_EC_DRBG revelations, and its "manipulatable" rating of the NIST curves stood until the 2026 seed reconstruction.
- It underpinned the rise of Curve25519 and Ed25519, now in TLS 1.3, SSH, Signal and WireGuard; NIST itself added both to SP 800-186.

**Its limits**

- Its authors designed some of the curves that pass, Curve25519 among them, so it is partly advocacy.
- The disc criterion is contested. secp256k1 fails it (D = −3), yet the only known effect is a √6 rho speed-up of about 1.3 bits. NIST SP 800-186 §C.1 states there is "no technical rationale for imposing a large lower bound on the square-free part of |Disc|".
- "Complete" and "ladder" favour Edwards and Montgomery shapes; complete Weierstrass formulas were published later (Renes, Costello and Batina, 2016).
- It does not cover nonce generation (the PuTTY bug), and its pages do not list P-521.

| Curve | \|D\| > 2^100 | Twist-attack cost |
| --- | --- | --- |
| secp256k1 | fails (D = −3) | 2^109.5 |
| NIST P-384 | passes | 2^191.8 |
| E-521 (over 2^521 − 1) | passes | 2^258.3 |

Values from the [SafeCurves disc page](https://safecurves.cr.yp.to/disc.html) and [twist page](https://safecurves.cr.yp.to/twist.html), read 2026-12-06. Treat its strictest criteria as risk preferences, not proven weaknesses.

## Open questions

- How was P-521's base point chosen? It does not fit the lrand48 recipe.
- What exactly does the NSA advisory say? Its primary text has not been checked; the quotes here come from secondary coverage.
- Is the suspected weakness in 256-bit curves classical or quantum, and does it extend to secp256k1? No public evidence either way.
- Why does the advisory leave P-521 off its flag list when CNSA 1.0 and 2.0 allowed only P-384?
- The OpenSSL CVE-2024-13176 details are unconfirmed beyond the Rapid7 listing.
- What is C512's exact twist security? Its 481-bit twist cofactor is still unfactored.
- How do C512 and P-521 compare in a real benchmark? The speed figures here are estimates.

## Sources

Pages opened and read for this brief:

- [NIST SP 800-186](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-186.pdf) (parameters, §3.2.1.5, §C.3, §G.1.4)
- [Anthropic: ECDSA curve origins](https://www.anthropic.com/research/ecdsa-curve-origins) (2026-10-16)
- [Filippo Valsorda: What to Make of the NSA Advisory](https://words.filippo.io/nsa-advisory/) (2026-12-02)
- [CSA Labs research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-nsa-immediate-pqc-directive-private-disclo/) (2026-12-03)
- [TNW: NSA encryption warning flags elliptic curves](https://thenextweb.com/news/nsa-encryption-guidance-elliptic-curves-rsa-bitcoin) (2026-12-03)
- [DEV: NSA's Post-Quantum Advisory, Six Steps and One Catch](https://dev.to/jamilxt/nsas-post-quantum-advisory-six-steps-and-one-catch-39hi) (2026-12-04)
- [BleepingComputer: Chrome to block ECDSA P-256 CA certs](https://bleepingcomputer.com/news/security/google-chrome-to-block-ecdsa-p-256-ca-certs-amid-cryptography-warnings) (2026-12-04; source for the Schneier and NCSC items)
- [Bitcoin Magazine: Bitcoin Security Consortium](https://bitcoinmagazine.com/news/bitcoin-security-consortium-valsorda) (2026-12-04)
- [Crypto Briefing: What the NSA warning means for Bitcoin](https://cryptobriefing.com/nsa-encryption-warning-bitcoin/) (2026-12-05)
- [SafeCurves disc](https://safecurves.cr.yp.to/disc.html) and [twist](https://safecurves.cr.yp.to/twist.html) pages (2026-12-06)

From search results (not opened in full): [oss-security on CVE-2024-31497](https://seclists.org/oss-sec/2024/q2/122), [Mozilla bug 1853908](https://bugzilla.mozilla.org/show_bug.cgi?id=1853908), [Mozilla bug 1623116](https://bugzilla.mozilla.org/show_bug.cgi?id=1623116), [Go vuln GO-2022-0217](https://pkg.go.dev/vuln/GO-2022-0217), [Rapid7 CVE-2024-13176](https://www.rapid7.com/db/vulnerabilities/alma_linux-cve-2024-13176/), [BoringSSL commit](https://boringssl.googlesource.com/boringssl.git/+/76bb1411acf5cf6935586182a3a037d372ed1636), [Mozilla bug 1128792](https://bugzilla.mozilla.org/show_bug.cgi?id=1128792), [CNSA (Wikipedia)](https://en.wikipedia.org/wiki/Commercial_National_Security_Algorithm_Suite), [CNSA FAQ](https://people.tamu.edu/~jml/CNSA-Suite-and-Quantum-Computing-FAQ.pdf), [Roetteler et al. 2017](https://eprint.iacr.org/2017/598), [Häner et al. 2020](https://arxiv.org/pdf/2001.09580), [arXiv 2604.02311](https://arxiv.org/html/2604.02311v1), [SafeCurves rigidity](https://safecurves.cr.yp.to/rigid.html), [CSO Online](https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html).

Linked by those pages but blocked or not opened: [NSA press release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) (HTTP 403), [Google security blog](https://blog.google/security/keeping-https-connections-safe-in-chrome/), [Schneier](https://www.schneier.com/blog/archives/2026/12/nsa-urging-transition-to-post-quantum-cryptography.html), [The Record](https://therecord.media/uk-cryptography-cyber-encryption).

Verification scripts (parameter checks and lrand48 seed reproduction; supersingularity and the C512 search; comparison metrics and twist factoring) are available from the author.
