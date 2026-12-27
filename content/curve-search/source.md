# Curve Search: Keeping GLV, Chasing the Discriminant

*Dec 16, 2026 · Brian Hirschfield*

secp256k1 is fast because of one property: a GLV endomorphism that costs a single field multiplication. SafeCurves marks it down for the same property. We set out to find larger curves that keep that speed, curves that are not Koblitz (*a* ≠ 0), and curves that pass the small-discriminant criterion secp256k1 fails. We built and vetted eleven curves at 256 and 512 bits, then checked the rbitcoin bk383/bk511 proposal against the results and compared eight standard and proposed curves on the same measures. Last, we found the most generic P-521-like curve: the smallest *b* giving a prime-order curve on P-521's field.

**The short answer:**

- **You cannot have everything on a prime field.** A cheap endomorphism forces a small CM discriminant.
- **Keeping the 1-multiplication GLV map without *a* = 0 means *j* = 1728** (*y*² = *x*³ + *ax*), at the price of cofactor 2.
- **Escaping the small discriminant means giving up either GLV or the prime field.**
- **bk511 is the best-founded *j* = 0 curve at its size.** Every claim we tested in its BIP checks out.

## Summary

| Curve | Prime | GLV | \|*D*\| > 2^100 | Rho | Twist rho |
| --- | --- | --- | --- | --- | --- |
| secp256k1 | 2^256 − 2^32 − 977 | yes | no | 2^127.0 | 2^108.7 |
| **secp256j** | 2^256 − 147879 | yes | no | 2^126.8 | 2^125.7 |
| GLS-256 | 2^128 − 173 (F_p²) | yes | **yes** | 2^127.3 | **2^63.0 ✗** |
| Stage-2-256 | 2^256 − 189 | no | **yes** | 2^127.8 | 2^117.8 |
| **fund512** | 2^512 − 6429 | yes | no | 2^255.0 | open |
| **secp512j** | 2^512 − 4398863 | yes | no | 2^254.8 | 2^253.7 |
| GLS-512 | 2^256 − 189 (F_p²) | yes | **yes** | 2^255.3 | 2^102.5 |
| Stage-2-512 | 2^512 − 569 | no | **yes** | 2^255.8 | 2^202.9 |
| bk383 | 2^383 − 1694677 | yes | no | 2^190.5 | 2^189.7 |
| bk511 | 2^511 − 66464101 | yes | no | 2^254.5 | 2^253.7 |

- **GLV cost:** "yes" means a 1-multiplication map; on GLS it is one F_p² multiplication.
- **Cofactor:** 2 for secp256j and secp512j, 1 for every other curve.
- **|*D*|:** 3 for *j* = 0 (secp256k1, fund512, bk383, bk511) and 4 for *j* = 1728. For the large-*D* curves it is 129 bits (GLS-256), 254 (GLS-512), 258 (Stage-2-256) and ≥ 188 (Stage-2-512, a proven lower bound).
- **fund512's twist rho** is unproven: ≥ 2^54.9.
- **bk383 and bk511** are from the rbitcoin BIP and were verified independently here.

Rho and twist rho include each curve's automorphism speed-up (see Conventions).

**Shared failures:** every curve in the Summary fails the three structural SafeCurves criteria that prime or near-prime order rules out: the Montgomery ladder, complete Edwards formulas, and Elligator 2.

## Standard and proposed curves

The same measures for the curves most often proposed alongside or instead of secp256k1. Every order was counted here from the curve's equation (PARI/GP SEA) and matched against the published order where one exists. bk383 and bk511 are in the Summary above.

| Curve | Prime | GLV | \|*D*\| > 2^100 | Rho | Twist rho |
| --- | --- | --- | --- | --- | --- |
| Curve25519 / Ed25519 | 2^255 − 19 | no | **yes** | 2^125.8 | 2^126.3 |
| P-256 | 2^256 − 2^224 + 2^192 + 2^96 − 1 | no | **yes** | 2^127.8 | 2^120.3 |
| FourQ | 2^127 − 1 (F_p²) | yes | no | 2^122.5 | 2^78.4 |
| P-384 | 2^384 − 2^128 − 2^96 + 2^32 − 1 | no | **yes** | 2^191.8 | 2^191.8 |
| Ed448-Goldilocks | 2^448 − 2^224 − 1 | no | **yes** | 2^222.8 | 2^222.8 |
| P-521 | 2^521 − 1 | no | **yes** | 2^260.3 | 2^230.1 |
| **satp521d1** (Epoch) | 2^521 − 1 | no | **yes** | 2^260.3 | 2^260.3 |
| P-521 field, smallest *b* | 2^521 − 1 | no | **yes** | 2^260.3 | open |
| E-521 | 2^521 − 1 | no | unproven | 2^259.3 | 2^259.3 |

- **Cofactor:** 8 for Curve25519, 4 for Ed448 and E-521, 392 for FourQ, 1 for the rest.
- **|*D*|:** 254.7 bits for Curve25519, 258 for P-256, 386 for P-384, 447.5 for Ed448, 523 for P-521 and 522.8 for satp521d1. FourQ's is 40. For the P-521-field smallest-*b* curve it is ≥ 168 bits, a proven lower bound.
- **FourQ confirms the pattern off the prime field.** Its speed comes from endomorphisms over F_p², and its CM discriminant is −40. Its maps cost more than one multiplication, and rho counts only negation.
- **satp521d1** is y² = x³ − 3*x* + 167884 over P-521's field: P-521's *a* = −3, with *b* the smallest value giving a prime-order curve and a prime-order twist. Every constant in its spec checks out. Its spec left *t*² − 4*p* unfactored. It splits into six distinct proven primes, so |*D*| = 2^522.8.
- **P-521 against satp521d1:** same field and same rho, but P-521's twist is 30 bits weaker (2^230.1). P-521's *b* comes from a seed; satp521d1's from a smallest-value rule.
- **P-521 field, smallest *b*:** y² = x³ − 3*x* + 2104 over P-521's field, the most generic curve of that shape. *b* = 2104 is the smallest value giving a prime-order curve, with no twist condition. Every *b* from 1 to 2103 was tested.
  - *n* is a proven prime, a full point count confirms it, and *n* < *p*, so the spare top bit is available.
  - Its twist has small factors up to a 44-bit prime, plus a 406-bit cofactor not yet factored. Its twist rho is open until that cofactor is factored.
  - Adding satp521d1's prime-twist condition is what moves the smallest *b* from 2104 to 167884.
- **Twist rho** matters most for x-only ladders and for code that does not check that a received point is on the curve.

## Why GLV matters

On secp256k1, φ(*x*, *y*) = (*βx*, *y*) equals *λ*·(*x*, *y*) for a 255-bit constant *λ*, but costs one field multiplication.

- **How it saves work:** split any scalar as *k* = *k*₁ + *k*₂*λ* with *k*₁, *k*₂ about 128 bits. Then *kP* = *k*₁*P* + *k*₂φ(*P*), computed together, which roughly halves the number of doublings.
- **What makes it possible:** p ≡ 1 (mod 3) and *a* = 0, so β is a cube root of unity.
- **Its cost:** the six automorphisms (±1, ±β, ±β²) also give Pollard's rho a √3 speed-up beyond negation. That's about 0.8 bit of security.

## fund512: a 512-bit Koblitz curve

*y*² = *x*³ + 2 over *p* = 2^512 − 6429, the smallest *c* giving a prime-order *j* = 0 curve.

- **Proven:** prime order, GLV checked, rho 2^255.0, embedding degree (*n* − 1)/14.
- **Search rule:** it had no twist condition. The quadratic twist is 3³ · 1572385196661719731 · *C*₄₄₇, where *C*₄₄₇ is a 447-bit composite with no factor below 2^100 found by ECM.
  - The combined twist attack is bounded below at 2^101.6, so it passes.
  - Twist rho is unproven: only ≥ 2^54.9 is provable without a full NFS factorization.
- **Name:** first labelled "secp512k1" and renamed **fund512**, because "secp512k1" already names a different public curve (Roasbeef's, 2^512 − 314258493, *b* = 7). There are also three different "secp384k1"s.

## Non-Koblitz GLV, first attempt: *D* = −11 (a wrong turn)

The smallest non-Koblitz discriminant that allows prime order is *D* = −11 (*j* = −32768). We built its norm-3 endomorphism with Vélu's formulas and searched both a plain rule and a twist-secure one. The twist-secure versions reached 2^122.7 and 2^249.0 twist rho.

**They don't keep GLV's benefit.** The map is a degree-3 endomorphism costing about 10 multiplications or an inversion, not an automorphism costing one. They are recorded here as a road not to take.

## secp256j and secp512j: *j* = 1728

A non-Koblitz curve with an automorphism beyond ±1 must have *j* = 1728. Over a prime field (*p* > 3), only *j* = 0 and *j* = 1728 have extra automorphisms.

- **Curves:** *y*² = *x*³ + 7*x* over 2^256 − 147879, and *y*² = *x*³ + 6*x* over 2^512 − 4398863.
- **The map:** φ(*x*, *y*) = (−*x*, *iy*), with *i*² = −1. One multiplication, like secp256k1's.
- **Cofactor:** the order is always even, since (0, 0) has order 2, so the best possible cofactor is 2. Implementations must check that points lie in the prime-order subgroup.
- **Twists:** the twist rule was part of the search, so both twists are 2 · 5 · prime, fully factored. That gives 2^125.7 and 2^253.7 twist rho, well above secp256k1's 2^108.7.

## Why no prime-field curve has both

Let φ be an endomorphism of degree *d*.

- **The bound:** φ² − *s*φ + *d* = 0 with |*s*| ≤ 2√*d*, so the CM discriminant satisfies |*D*| ≤ 4*d*.
- **Applied to cheap maps:** a map cheap enough for GLV has tiny *d* (1 for *j* = 0 and *j* = 1728, 3 for *D* = −11). |*D*| > 2^100 would need *d* > 2^98.
- **The way out:** move to F_p², where Frobenius supplies a cheap map of degree *p*. But SafeCurves states: "However, SafeCurves requires prime fields."

So no curve can satisfy GLV speed, SafeCurves' discriminant rule and its prime-field rule at once. We built both sides of the trade.

## Stage 1: GLS curves over F_p²

These are Galbraith–Lin–Scott curves: take *E*/F_p: *y*² = *x*³ − 3*x* + *B*, twist it over F_p² = F_p(*i*) by μ = 1 + *i*, and use ψ(*x*, *y*) = (*u_x*·*x̄*, *u_y*·*ȳ*).

- **The map's cost:** with μ = 1 + *i*, *u_x* = *i* and multiplying by it is free, so ψ costs one F_p² multiplication.
- **Gained:** |*D*| of 129 and 254 bits, and prime order. ψ² = −1 is a group automorphism of order 4, so rho is √(π*n*/8).
- **Lost:** the prime field, and twist strength. The quadratic twist of *E*′ is *E*(F_p²), of order (*p* + 1 − *t*)(*p* + 1 + *t*), so the largest twist prime is at most about *p*.
  - At 256 bits that caps twist rho near 2^64 (measured 2^63.0), which fails.
  - At 512 bits a search rule set to SafeCurves' exact twist bar found *B* = 4476: twist prime 206 bits, twist rho 2^102.5, combined 2^102.7. Both pass, but narrowly.

## Stage 2: prime field, large *D*, no GLV

These are *y*² = *x*³ − 3*x* + *B* over 2^*k* − *c* with *p* ≡ 3 (mod 4). The search took the smallest *B* with prime order and the SafeCurves twist bar.

- **256 bits:** *B* = 943. |*D*| is 258 bits, twist 3 · 41² · 229 · *P*₂₃₆, twist rho 2^117.8, embedding degree (*n* − 1)/24.
- **512 bits:** *B* = 630. |*D*| ≥ 2^188 is a proven lower bound assuming ECM-80, twist rho 2^202.9, embedding degree > 10⁶ (the exact value needs a 307-bit cofactor of *n* − 1 factored).
- **Same prime as a known weak curve:** this 512-bit curve uses the same prime 2^512 − 569 over which *y*² = *x*³ + 7 is supersingular (see the [P-521 brief](/content/p521)). Our curve has *a* = −3 and trace *t* ≠ 0, so it is ordinary, not that weak curve.
- **Flag:** both curves have *n* just above 2^*k* (257 and 513 bits). The rule did not require *n* < *p*.
- **Lost:** GLV entirely.

## The ladder, step by step

**256 bits:**

1. **secp256k1 → secp256j.**
   - *Gained:* not Koblitz; twist rho 2^108.7 → 2^125.7.
   - *Kept:* the 1-multiplication map.
   - *Lost:* 0.2 bit of rho, cofactor 1 → 2, single-exponentiation square roots (*p* ≡ 1 mod 8), and the small invalid-curve set. A *j* = 0 curve has only six twists; with *a* ≠ 0 any *b*′ works, so validation is mandatory.
2. **secp256j → GLS-256.**
   - *Gained:* |*D*| passes, prime order, +0.5 bit of rho.
   - *Kept:* a cheap map.
   - *Lost:* the prime field, and twist rho (2^63, unfixable at this size).
3. **GLS-256 → Stage-2-256.**
   - *Gained:* the prime field back, twist rho passes, the largest |*D*| and the best rho.
   - *Lost:* GLV (about half the doublings come back), and *n* grows to 257 bits.

**512 bits:**

1. **fund512 → secp512j.**
   - *Gained:* not Koblitz, and an exact twist of 2^253.7 instead of an unproven one.
   - *Kept:* the 1-multiplication map.
   - *Lost:* 0.2 bit of rho, cofactor 2, cheap square roots.
2. **secp512j → GLS-512.**
   - *Gained:* |*D*| passes, prime order.
   - *Lost:* the prime field, and twist margin (2^253.7 → 2^102.5).
3. **GLS-512 → Stage-2-512.**
   - *Gained:* the prime field back, twist rho 2^202.9.
   - *Lost:* GLV, and *n* grows to 513 bits.

## Review: rbitcoin's bk383 and bk511

[bip-bk-curves](https://github.com/rbitcoin-org/bips/blob/bk-tapscript/bip-bk-curves.md) (Draft, Brandon Black) specifies two *j* = 0 curves. Its rule is the same smallest-*c*, smallest-*b* scan as ours, plus three conditions:

- *p* ≡ 7 (mod 12);
- *n* < *p*, which leaves one spare top bit in 48- and 64-byte encodings to carry *y* parity;
- a quadratic twist of order 3·*q* with *q* prime. That is the best possible for *j* = 0, since prime *n* forces *t* ≡ 1 (mod 3).

**Independently verified here (all pass):**

| Claim | bk383 | bk511 |
| --- | --- | --- |
| *p*, *n*, *q* proven prime; *p* ≡ 7 (mod 12); *n* < *p* | yes | yes |
| *G* rule (smallest *x*, even *y*), *β*, *λ*, *λG* = (*βG_x*, *G_y*) | yes | yes |
| Rho √(π*n*/12) / twist rho √(π*q*/12) | 2^190.5 / 2^189.7 | 2^254.5 / 2^253.7 |
| Embedding degree (from a full factorization of *n* − 1) | (*n* − 1)/10 | *n* − 1 |
| Selection rule reproduced from *c* = 1 | (1694677, 14) | (66464101, 3) |
| Same rule without the twist clause on 2^256 − 2^32 − *c* | regenerates secp256k1 (977, 7) | |

**What it means for this work:**

- **bk511 beats fund512** on twist (proven 3·*P*₅₁₀ against open), encoding (one spare bit against none) and measured performance. It is the better choice for a 512-bit-class *j* = 0 curve.
- **The BIP names the correlated risk.** *j* = 0 shares *D* = −3 with secp256k1, so an attack on that class hits both. It cites [Koshelev–Sansò](https://eprint.iacr.org/2024/1985) on endomorphisms for moderate CM discriminants. Our GLS and Stage-2 curves are the ones here that sit outside that class.
- **Not checked:** its performance numbers (libbkcurves) and its ECPP certificates.

## Why *p* ≡ 7 (mod 12)

By the Chinese Remainder Theorem, *p* ≡ 7 (mod 12) means **both *p* ≡ 1 (mod 3) and *p* ≡ 3 (mod 4)**. For *y*² = *x*³ + *b*, each half buys one property. secp256k1, fund512, bk383 and bk511 all satisfy it.

**First half: *p* ≡ 1 (mod 3) gives GLV, and a safe curve.**

- **GLV exists.** F_p* has order *p* − 1, so it contains a primitive cube root of unity *β* exactly when 3 divides *p* − 1. *β* gives the map φ(*x*, *y*) = (*βx*, *y*), the 1-multiplication automorphism.
- **The curve is ordinary, not supersingular.** If *p* ≡ 2 (mod 3), every *y*² = *x*³ + *b* has exactly *p* + 1 points (trace 0). That makes it supersingular, with embedding degree 2, so the MOV attack moves its discrete log into F_p², which is far easier. That is the weak *y*² = *x*³ + 7 over 2^512 − 569 in the [P-521 brief](/content/p521): that prime is ≡ 2 (mod 3).
- **Point counts come cheaply.** *p* ≡ 1 (mod 3) lets you write 4*p* = *t*² + 3*v*², which gives the six possible orders directly (Cornacchia's algorithm). That is how both our searches and the BIP's avoided SEA point counting.

**Second half: *p* ≡ 3 (mod 4) gives fast square roots.**

- **One exponentiation:** a square root is *y* = *c*^((*p*+1)/4) mod *p*, with no Tonelli–Shanks loop. This is what BIP340's `lift_x` uses to recover a point from its *x*-coordinate. It is also constant-time and branch-free, which helps with side channels.
- **A free parity bit:** −1 is not a square, so *y* and *p* − *y* have opposite parity. A single parity bit therefore picks out the point. bk-curves stores that bit in the spare top bit of the encoding.

**The four cases for primes above 3:**

| *p* mod 12 | mod 3 | mod 4 | *j* = 0 GLV? | Square root | Example |
| --- | --- | --- | --- | --- | --- |
| **7** | 1 | 3 | yes | one exponentiation | secp256k1, fund512, bk383, bk511 |
| 1 | 1 | 1 | yes | Tonelli–Shanks (slower) | secp256j's prime (used for *j* = 1728) |
| 11 | 2 | 3 | no: supersingular | one exponentiation | 2^512 − 569 (weak for *x*³ + 7) |
| 5 | 2 | 1 | no: supersingular | slower | — |

Only *p* ≡ 7 (mod 12) gives both the endomorphism and fast square roots, which is why bk-curves puts it directly into its search rule.

**The same fact explains two trade-offs seen earlier on this page:**

- **The *j* = 1728 curves cannot have both.** Their map (*x*, *y*) ↦ (−*x*, *iy*) needs *i* = √−1 in F_p, which requires *p* ≡ 1 (mod 4). That rules out the fast-square-root case, so secp256j and secp512j need Tonelli–Shanks. For *j* = 0, the two conditions sit on different moduli (3 and 4), so *p* ≡ 7 (mod 12) satisfies both.
- **GLS needs the opposite of *j* = 1728.** It requires *p* ≡ 3 (mod 4) so that −1 is *not* a square. That makes F_p² = F_p(*i*) a genuine quadratic extension.

## Why *n* < *p*: the spare parity bit

bk-curves wants every value in the protocol to fit in the same *L* bytes (48 for bk383, 64 for bk511) with the top bit always 0. That covers field elements, secret keys, signature scalars and points. The free top bit then carries the parity of *y*, so a full point costs *L* bytes: bytes(*x* + (*y* mod 2)·2^(8*L*−1)).

**Two conditions make this work.**

- ***p* < 2^(8*L*−1)**, so an *x*-coordinate never needs the top bit. This is why the sizes are 383 and 511 bits.
- ***n* < *p*.** Hasse's bound only puts *n* within about 2√*p* of *p* + 1, so *n* can exceed *p*. If *p* is close to the limit, *n* would then spill into the top bit. Requiring *n* < *p* is a simple sufficient rule: it forces *n* < 2^(8*L*−1) as well. For *j* = 0 there are six possible orders per *p*, about half of them below *p*, so the condition costs the search roughly a factor of 2.

**Which curves have the spare bit** (computed from each curve's *p* and *n*):

| Curve | *L* | *p* bits | *n* bits | Spare top bit? | Why not |
| --- | --- | --- | --- | --- | --- |
| secp256k1 | 32 | 256 | 256 | no | *p* uses all 256 bits |
| **bk383** | 48 | 383 | 383 | **yes** | |
| **bk511** | 64 | 511 | 511 | **yes** | |
| fund512 | 64 | 512 | 512 | no | *p* uses all 512 bits |
| secp512j | 64 | 512 | 511 | no | *n* fits, *p* does not |
| Stage-2-512 | 64 | 512 | **513** | no | *n* > 2^512: scalars don't fit in 64 bytes at all |

**What it removes from Bitcoin's protocols.** secp256k1 has no spare bit, so BIP340 dropped *y* entirely and fixed every key to even *y*. That convention spreads through the protocol stack. Quoted from the specifications:

- **[BIP340](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki):**
  - Keys: "Instead of using compressed 33-byte encodings … public keys in this proposal are encoded as 32 bytes."
  - Signing negates the secret key, "Let *d* = *d′* if *has_even_y(P)*, otherwise let *d* = *n* − *d′*", and the nonce the same way.
  - Verification "relies on the fact that *lift_x* always returns a point with an even Y coordinate."
- **[BIP341](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki):** a script-path spend must reveal the tweaked key's parity: "If *q* ≠ *x(Q)* or *c[0]* & 1 ≠ *y(Q)* mod 2, fail."
- **[BIP327](https://github.com/bitcoin/bips/blob/master/bip-0327.mediawiki):** MuSig2 carries a sign through key aggregation and tweaking, "The value *gacc*: 1 or −1 mod *n*", updated whenever an intermediate key has odd *y*.

With the parity bit inside *L* bytes, keys are full points at no size cost, and none of that bookkeeping is needed. As bk-curves puts it, "*x*-only keys saved a byte on secp256k1; here they would save nothing."

**Other effects:**

- **Sizes:** keys are *L* bytes and signatures (*R*, *s*) are 2*L*: 96 bytes for bk383 and 128 for bk511.
- **Canonical encodings:** each point has exactly one encoding. The all-zero string never decodes, because *x* = 0 is not on the curve (*b* is a non-residue), so it is free to mean "point at infinity" later.
- **Unbiased hash-to-scalar:** *n* sits just below 2^(8*L*−1), so reducing an 8*L*-bit hash mod *n* is almost perfectly uniform. The bias is 2^−191 for bk383 and 2^−256 for bk511. Stage-2-512 shows the opposite failure: its *n* exceeds 2^512, so a 512-bit hash can never reach the top of the scalar range.

**Costs:**

- **Security:** each bit given up costs half a bit of rho security. bk511 is 2^254.5 against 2^255.0 for a full 512-bit *j* = 0 curve such as fund512.
- **Arithmetic headroom:** a single spare bit leaves 64-bit-limb arithmetic almost no headroom, so libbkcurves uses unsaturated limbs (7×55 and 9×57).

**What it means for our curves:** none of them has the spare bit. Re-running the Stage-2 searches with "*p* < 2^(*k*−1) and *n* < *p*" added would give them the same 48- and 64-byte encoding properties as bk-curves.

## Why the twist is 3·*q*

On a *j* = 0 curve with prime order, the quadratic twist's order is always divisible by 3. So "3 × a prime" is the best twist possible, and it makes the twist almost as hard to attack as the curve. bk383 and bk511 achieve exactly that; secp256k1 and fund512 do not.

**Why 3 always divides the twist order:**

1. **Start from *p* ≡ 1 (mod 3).** For *j* = 0 this gives 4*p* = *t*² + 3*v*², the identity behind the six orders.
2. **Reduce mod 3.** The 3*v*² term vanishes and 4*p* ≡ 1, so *t*² ≡ 1 and ***t* ≡ ±1 (mod 3)**.
3. **Prime order rules out one case.** *n* = *p* + 1 − *t* ≡ 2 − *t* (mod 3). If *t* ≡ −1 then 3 divides *n*, so prime *n* forces ***t* ≡ 1** (and *n* ≡ 1).
4. **The twist inherits the 3.** Its order is *p* + 1 + *t* ≡ 1 + 1 + 1 ≡ **0 (mod 3)**.
5. **Geometrically:** the twist *y*² = *x*³ − *b* has the points (0, ±√−*b*), which have order 3. *b* is a non-residue on these curves, so −*b* is a residue and those points exist.

The cofactor can never be 1, so **3 × prime is the minimum**. Checking it costs one primality test on (*p* + 1 + *t*)/3, which is why bk-curves could make twist security exact for free.

**Computed:**

| Curve | *t* mod 3 | *n* mod 3 | Twist order |
| --- | --- | --- | --- |
| secp256k1 | 1 | 1 | 3² · (253-bit composite) |
| fund512 | 1 | 1 | 3³ · (508-bit composite) |
| **bk383** | 1 | 1 | **3 · (382-bit prime)** |
| **bk511** | 1 | 1 | **3 · (510-bit prime)** |

300 random 128-bit *j* = 0 curves with prime order all had *t* ≡ 1 (mod 3) and a twist order divisible by 3.

**Why it matters.** An *x*-coordinate that is not on the curve lands on the twist whenever code uses an *x*-only ladder or skips the *y*² = *c* check. The twist's structure then sets how much an attacker learns.

- **The 3 costs almost nothing.** Points of order 3 reveal only the secret mod 3, about **1.58 bits per query**. bk-curves: "cofactor 3 limits the leak to at most about 1.58 bits per query."
- **The prime *q* carries the rest.** *q* ≈ *p*/3, so twist rho is √(π*q*/12): **2^189.7 for bk383 and 2^253.7 for bk511**, within a bit of each curve's own rho.
- **Compare secp256k1.** Its twist, 3² · 13² · 3319 · 22639 · *P*₂₂₀, leaks the secret mod about 2^33 cheaply and leaves twist rho at 2^108.7, about 18 bits below the curve.
- **Compare fund512.** Its twist, 3³ · (61-bit prime) · (447-bit composite), is why its twist rho is unproven.

**Limits:**

- **Only one of six twists is covered.** The rule covers the **quadratic** twist, the one an *x*-only or unchecked decoder lands on. The other four sextic twists still have small factors (attacks using their known small factors cost 2^152 to 2^247), so full point validation stays mandatory.
- **For *j* = 1728 the unavoidable factor is 2, not 3.** (0, 0) has order 2 on both the curve and its twist. That is why secp256j's twist is 2 · 5 · prime; the best possible would be 2 · prime.

## Conventions and corrections

- **Rho** is √(π*n* / (2·|Aut|)): |Aut| = 6 for *j* = 0, 4 for *j* = 1728, 2 otherwise. On GLS curves, ψ's order-4 action counts the same way.
- **Twist rho** uses the twist's own automorphism group (the bip-bk-curves convention). Our first figures used SafeCurves' √(π*q*/4) and were 0.8 bit (*j* = 0) or 0.5 bit (*j* = 1728) too high. They are corrected throughout; the change affects no pass/fail result.
- **Combined twist attack** follows SafeCurves' method: brute-force the small factors, then kangaroo on the remainder. Our code reproduces SafeCurves' published 2^109.5 for secp256k1.

## Open questions

- **fund512's twist rho:** needs an NFS factorization of the 447-bit cofactor.
- **Stage-2-512:**
  - its exact embedding degree needs a 307-bit cofactor of *n* − 1 factored;
  - |*D*| is a lower bound, not an exact value.
- **Stage-2 curves:** *n* exceeds 2^*k*. A rule with *n* < *p*, as in bk-curves, would fix it.
- **Rigidity:** for GLS, Stage-2 and the P-521-field curve, "smallest *B*" rests on PARI's SEA point counts. Nothing reproduced it independently.
- **E-521's |*D*|:** *t*² − 4*p* is 523 bits with a 516-bit part unfactored.
- **satp521d1's rule:** the spec says every *b* from 1 to 167884 was tested. That search was not re-run here.
- **P-521 field, smallest *b* = 2104:**
  - its twist rho needs the 406-bit twist cofactor factored;
  - its exact embedding degree needs a 463-bit cofactor of *n* − 1 factored;
  - |*D*| is a lower bound, not an exact value.
- **Not measured:**
  - speed, for every curve built here;
  - Weil descent, for the GLS curves.

## Method

- **Point counting:** *j* = 0 orders came from Cornacchia's algorithm on 4*p* = *t*² + 3*v*² (the six possible orders, no point counting needed). *j* = 1728 orders came from *p* = *A*² + *B*². GLS and Stage-2 used PARI/GP SEA, with early abort for prime order.
- **Standard and proposed curves:** PARI/GP SEA from each equation. Orders matched OpenSSL's *n*·*h* (NIST, Brainpool), RFC 7748 (Curve25519), 392·*N* (FourQ) and satp521d1's spec. Each curve's cofactor came out as specified. A discriminant counts as proven only when `coredisc` finished within 300 s.
- **Primality:** proven with FLINT.
- **Factoring:** ECM, PARI's `factor`, and `coredisc` for *D*.
- **Search:** eight independent GP workers with a coordinator that keeps "smallest *B*" exact and stops itself at preset limits. For the P-521-field search, three helpers took over the slow workers' remaining *b* values, and a separate check confirmed from all the logs that every *b* below 2104 was tested. Every chosen curve was rechecked in independent pure-Python curve arithmetic.

## Sources

- [bip-bk-curves.md](https://github.com/rbitcoin-org/bips/blob/bk-tapscript/bip-bk-curves.md), rbitcoin-org (Draft)
- [SafeCurves: CM field discriminants](https://safecurves.cr.yp.to/disc.html) · [Twist security](https://safecurves.cr.yp.to/twist.html) · [Fields](https://safecurves.cr.yp.to/field.html)
- Galbraith, Lin, Scott, [Endomorphisms for faster elliptic curve cryptography on a large class of curves](https://eprint.iacr.org/2008/194)
- Koshelev, Sansò, [Endomorphisms for Faster Cryptography on Elliptic Curves of Moderate CM Discriminants](https://eprint.iacr.org/2024/1985)
- [BIP340](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki) (Schnorr signatures) · [BIP341](https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki) (Taproot) · [BIP327](https://github.com/bitcoin/bips/blob/master/bip-0327.mediawiki) (MuSig2)
- RFC 7748 (Curve25519, Curve448) · NIST SP 800-186 (P-256, P-384, P-521)
- Costello, Longa, "FourQ: four-dimensional decompositions on a Q-curve over the Mersenne prime" (2015)
- Aranha, Barreto, Pereira, Ricardini, "A note on high-security general-purpose elliptic curves" (E-521)
- [libsatp521d1](https://github.com/epochbtc/libsatp521d1), epochbtc (research code, not audited), `doc/satp521d1.md` @4824ad6
- Tools: [PARI/GP](https://pari.math.u-bordeaux.fr/) · [FLINT](https://flintlib.org/)

## Parameters

Generated from the stored parameter files and search outputs (not retyped).

**fund512**: y^2 = x^3 + b over F_p, p = 2^512 - 6429

```
p    = 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe6e3
a    = 0x0
b    = 0x2
n    = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed2f65327d8d308f15c93f69960103a5e53430e83872e4d636977796a88f6c975
h    = 0x1
Gx   = 0x2
Gy   = 0xda88578c8a4e1714f416731617bcf995e98aa111bdbbfe781fc2eca9a62ac1df8db90230d7a43188e0cda50826906bef6455ce3267673ba109c7c00b8a3d5af4
beta = 0xe3116922ca0f6b701a9d6de48c7a6c81435f6654a16811ce09229ec24f809d337eef901a65d42587e814d1928fe72fda1443c946298f7c231b06df54c1ffe00e
lambda = 0x225d90367aa262a6b564d10bb6c117568f5963797cee0e5bc9522694aeebee74d7b7e3d6f4c277f34f0e843050589397b92ea3ae59fb65d0fe7a515d7ae3f7fa
```

**secp256j**: y^2 = x^3 + a*x over F_p (b = 0, j = 1728), p = 2^256 - 147879

```
p    = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdbe59
a    = 0x7
b    = 0x0
n    = 0x7fffffffffffffffffffffffffffffff768f0a8601bc4978172e94a1d04c1209
h    = 0x2
Gx   = 0xdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe068f
Gy   = 0xef29f945b0b2b506424aa6ddd3c85afca150253fee80264ba772a29cf222fe71
i    = 0x25bd0df7c93a31ed13212bee4590becb5771074cfce0629f2fe5a3840666ae91
lambda = 0x2dd4954e84010c57f6862a006da8c40c3bf4637cb6bb9181266096a7d4f5ad7d
```

**secp512j**: y^2 = x^3 + a*x over F_p (b = 0, j = 1728), p = 2^512 - 4398863

```
p    = 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbce0f1
a    = 0x6
b    = 0x0
n    = 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc06aea8d483574911e73cf37fe649ecc11fb0b2b6ddaf6110ceee6972abbf1c5
h    = 0x2
Gx   = 0xf6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db6db69ab457
Gy   = 0x907e8a984f72e856a70aebf34d687b227a4b17e2f8f8f1bd66ba8d9c3b31604119ad123db2956b66c4f36b5ae74960515cbf30cdd9439b59cbddfc94fbef6254
i    = 0x85d60466c23686bbd03222c1ad9c3953bd3ca859357a1de0ccd2e5f10782c710837a21e4e829831364c2ad1ccbd91a4847a747af6ebddc097a7aa6a2cd49cae9
lambda = 0x5b5b792ffc2ee0775d2e0d90d938fd6d9c0088ae523faedaf8d8ad820d74708fe2e5f33367e2bb3928dec8d94959878c66e5cd7589ea6e0a29860e6e4cd7068b
```

**GLS-256**: E′: y² = x³ + A2·x + B2 over F_p² = F_p(i), the twist by μ of E: y² = x³ − 3x + B over F_p

```
p    = 0xffffffffffffffffffffffffffffff53   (2^128 - 173)
mu   = 0x1 + 0x1*i
B_Fp = 0x1726
A2   = 0x0 + 0xffffffffffffffffffffffffffffff4d*i
B2   = 0xffffffffffffffffffffffffffffd107 + 0x2e4c*i
n    = 0xfffffffffffffffffffffffffffffea6b0175865fa9035ab644d15a7c018a3bd
Gx   = 0x1 + 0x0*i
Gy   = 0x606960bc021c8eb8e12b1d31af68306a + 0x7a15e3bc7065f706cebb46dea26c9751*i
ux   = 0x0 + 0x1*i
uy   = 0xbd02a0fc5c0767369547efa8b59d9d3c + 0xbd02a0fc5c0767369547efa8b59d9d3c*i
lam  = 0x152ce42e4383e433a8f416321f6c3edcd4677c22cfd51d037ac28d5261e2a0ea
```

**GLS-512**: E′: y² = x³ + A2·x + B2 over F_p² = F_p(i), the twist by μ of E: y² = x³ − 3x + B over F_p

```
p    = 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43   (2^256 - 189)
mu   = 0x1 + 0x1*i
B_Fp = 0x117c
A2   = 0x0 + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff3d*i
B2   = 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdc4b + 0x22f8*i
n    = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe86a62ddd97c685365bb78e5d34fbf90bb634527536a99194f64c228df713b2023d
Gx   = 0x5 + 0x0*i
Gy   = 0x71a41cf56b680ee8ad4df15386b38a8e4468996ac5c4743d5519dbe53137c569 + 0x5a21f8e42a7dd6c56caf0dbdcb7c2af16fde1ceb28e51e16124d7964aea2ca72*i
ux   = 0x0 + 0x1*i
uy   = 0x449ab34912ab449566e7bb964e1355e0ec4ed2107da24e487e39aa0c16738f05 + 0x449ab34912ab449566e7bb964e1355e0ec4ed2107da24e487e39aa0c16738f05*i
lam  = 0xb1605302faeb1655e60eff7678a6e5edc77bd04b2a46960ffa0860b8b23764593067471b929d7b01ecc2b54e790be49bdb6e508c68f9b268286f1c4f25424542
```

**Stage-2-256**: y² = x³ − 3x + 943, p = 2^256 − 189

```
p    = 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43
n    = 0x10000000000000000000000000000000048a4a5413a7f285fcba37895b83265b9
Gx   = 0x3
Gy   = 0x1f
```

**Stage-2-512**: y² = x³ − 3x + 630, p = 2^512 − 569

```
p    = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffdc7
n    = 0x10000000000000000000000000000000000000000000000000000000000000001d1e93ba97d086c973ef972657f5d1af56830010aed0293f6324803d92a27862b
Gx   = 0x1
Gy   = 0xdf42bca7ed075fea8ac77436d9753b1ac3030b28c492dde7882a1eee5a508f1c31d0e540928fe0ecb48649f2d094715614e6708ef36161eee64f2ac9ec1df4c8
```


**P-521 field, smallest *b***: y² = x³ − 3x + 2104, p = 2^521 − 1

```
p    = 0x1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
n    = 0x1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffeb388a138177f002fb948a5b72290b2ffd656e89b94a1d1b889f9e3493b252fc0b
Gx   = 0x3
Gy   = 0x1db5e0b66d86bbbf8be3a071ee46b483a33201f9a089de9211418839caaa7edec8a61c9277fc0cfa93a675c601724727458701a4fa2f2c75582427bbd51fa9228e3
```
