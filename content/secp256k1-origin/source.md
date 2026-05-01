# Who Originally Created secp256k1

## Executive summary

The earliest **publicly accessible, formal specification** that defines the *named* curve **secp256k1** (including its exact field prime *p*, coefficients *a=0*, *b=7*, base point *G*, order *n*, and cofactor *h*) is **“SEC 2: Recommended Elliptic Curve Domain Parameters, Version 1.0” dated September 20, 2000**, attributed on its cover to **“Certicom Research”** (with a Certicom mailing-list contact), and copyrighted by **Certicom Corp.** citeturn43view0turn11view1

Across the primary SECG/Certicom documents examined (SEC 2 v1.0 and the later SEC 2 v2.0 dated January 27, 2010), there is **no explicit statement naming an individual inventor/author as “the creator” of the secp256k1 parameters**. Instead, the documents present the curve as part of a *standards* publication under **Certicom Research / SECG** auspices, and SEC 2 v2.0 provides an individual **contact** (Daniel R. L. Brown) but still does not claim he (or anyone else) authored the curve parameters. citeturn43view0turn43view1turn35view0

Academic work most directly connected to why **secp256k1 is “special”** focuses on **classes of curves with efficiently computable endomorphisms** (and on “Koblitz curves” and related CM/endomorphism ideas). The key primary paper in the SEC 2 v2.0 reference list—**Gallant, Lambert, Vanstone (CRYPTO 2001)**—is authored by **Certicom Research** researchers and explains endomorphism-based speedups on certain curve families, including prime-field curves of the form **y² = x³ + b** (the same family as secp256k1’s y² = x³ + 7). However, this paper **does not claim authorship of secp256k1’s specific parameters**; it is better read as technical background that makes such curves attractive. citeturn34view0turn10view1turn35view0

Historical evidence from Bitcoin’s own early source code shows that Bitcoin did **not** define secp256k1’s parameters itself; instead, it selected the curve by name via OpenSSL’s **NID_secp256k1** identifier, demonstrating that Bitcoin treated secp256k1 as an **external standardized curve** (ultimately from the SEC 2 family). citeturn28view0

The most rigorously supportable attribution, therefore, is: **secp256k1 was standardized and published by Certicom Research / the SECG ecosystem, and the public record does not identify a single individual as the “original creator” of its exact parameters.** Claims assigning creation to a named individual (e.g., Neal Koblitz, Scott Vanstone) are generally **inferences from adjacent research (Koblitz curves; endomorphism acceleration) rather than direct primary attribution** in the standards documents that actually define secp256k1.

## Earliest published definition of secp256k1

The earliest publicly accessible document found that **defines secp256k1 explicitly as a named curve with concrete domain parameters** is:

**SEC 2: Recommended Elliptic Curve Domain Parameters, Version 1.0 (September 20, 2000).** citeturn43view0turn11view1

Within SEC 2 v1.0, secp256k1 appears under **“Recommended Parameters secp256k1”** in the section for 256-bit prime-field curves, and the document states that these are the elliptic curve domain parameters “associated with a Koblitz curve secp256k1,” then enumerates the sextuple *(p, a, b, G, n, h)*. citeturn11view1turn11view0

A critical negative finding (supporting SEC 2 as the “first definitional source” in the accessible public record): the **ANSI X9.62-1998 working draft** (September 20, 1998) does **not** contain “secp256k1” (nor even “secp256…” as a token), indicating that—at least in that draft form—the secp256k1 named curve was not defined there. citeturn37view0turn38view0turn38view1

**Unverified earlier drafts:** A modern secondary source (a recent engineering paper) cites a **“SEC2-Ver-0.6 (1999)”** technical report, implying earlier internal/working versions may have existed. However, this report could not be located as a verifiable, accessible primary artifact in the research above, so it cannot be used to establish earlier public authorship or parameter provenance. citeturn13search23

## Authorship and attribution in SECG/Certicom SEC 2 and related documents

### What SEC 2 v1.0 and v2.0 do say

The cover of **SEC 2 v1.0 (Sept 20, 2000)** attributes the document to **“Certicom Research”**, provides a contact mailing list, and asserts **©2000 Certicom Corp.** citeturn43view0

The cover of **SEC 2 v2.0 (Jan 27, 2010)** likewise attributes the document to **“Certicom Research”**, lists an individual as **contact** (Daniel R. L. Brown), and asserts **©2010 Certicom Corp.** citeturn43view1

These are the strongest primary statements attached to the *publication* itself. Notably, neither cover uses wording such as “authored by X” for the curve parameters; the attribution is organizational (“Certicom Research”) plus a contact person (v2.0). citeturn43view0turn43view1

### What SEC 2 v1.0 and v2.0 do *not* say

In the portions reviewed, SEC 2 does **not** provide a named individual “creator” of the secp256k1 parameter set. Instead, it standardizes the parameter values and labels them as recommended parameters (and, specifically, “associated with a Koblitz curve”). citeturn11view1turn35view0turn43view0

This is important because, for many other standard curves, one can sometimes find a documented generation procedure (notably for “verifiably random” curves). SEC 2 explicitly distinguishes between **Koblitz-associated parameters** and **verifiably random parameters** (e.g., secp256k1 vs secp256r1), but does not provide a comparable “seed” or “verifiably chosen” derivation trail for secp256k1 in the same way it does for some “r1” curves. citeturn11view0turn35view0turn11view2

### How authoritative Internet standards treat SEC 2 authorship

The IETF’s TLS ECC RFC **4492 (May 2006)** enumerates supported named curves—including **secp256k1**—and explicitly states: “**The named curves defined here are those specified in SEC 2**.” This positions SEC 2 as the definitional source for secp256k1 in Internet protocol contexts, without naming an individual originator. citeturn41view0

## Academic and Certicom research context for “Koblitz curves” and endomorphism-special curves

A major source of confusion in “who created secp256k1” discussions is the name “Koblitz curve.” There are at least three layers:

The foundational proposals of **elliptic-curve cryptography** are historically credited to **Neal Koblitz** and **Victor S. Miller** in the mid-1980s (general ECC, not secp256k1 as a standardized parameter set). citeturn12search2

“Koblitz curves” as a special class of curves historically connect to work by **Neal Koblitz** on curves with special structure exploitable for efficiency—often discussed in terms of Frobenius endomorphisms and CM properties. SEC 2 v2.0’s reference list explicitly cites Koblitz’s work in this area. citeturn10view1turn33search1

A separate (but related) efficiency stream is **endomorphism-based scalar multiplication** on curves with efficiently computable endomorphisms, most famously the **GLV method** by **Robert P. Gallant, Robert J. Lambert, and Scott A. Vanstone** (with affiliations including **Certicom Research**). This paper is directly relevant because it gives prime-field examples where an efficiently computable endomorphism exists on curves of form **y² = x³ + b**. citeturn34view0turn10view1

In the GLV paper, one explicit example for prime fields is:

> “Let p ≡ 1 (mod 3) … consider the elliptic curve E2 : y² = x³ + b …” (Example 4)

This is structurally the same curve family as secp256k1 (which has **a=0, b=7**). citeturn34view0turn11view1turn35view0

SEC 2 itself ties secp256k1 to this conceptual bucket by labeling it “associated with a Koblitz curve,” reinforcing that its intended distinguishing feature is algebraic structure enabling efficiency. citeturn11view1turn35view0

Crucially, none of these academic references—Koblitz’s CM curves, or GLV’s efficient endomorphisms—constitute a primary claim that the named individuals selected *this exact prime p, generator G, and order n* as standardized in SEC 2. They establish **technical ancestry**, not **parameter authorship**.

## Historical evidence connecting individuals to creation or selection of the specific secp256k1 parameters

### What can be supported directly from primary sources

The strongest direct evidence about “who” is organizational rather than individual:

The curve parameters are published in a standards document attributed to **Certicom Research** (under SEC/SECG branding), with **Certicom Corp** copyright. citeturn43view0turn43view1turn11view1

The curve’s object identifier **1.3.132.0.10** is within an arc labeled **certicom(132)**, and OID registries describe it as the “SEC 2” recommended elliptic curve domain “secp256k1,” further tying administrative ownership/registration to the Certicom namespace. citeturn29search17turn36search6turn29search17

SECG itself describes the group as an **industry consortium founded in 1998** to develop cryptographic standards, which is consistent with standards emerging from a committee process rather than an individually authored curve. citeturn15search3

### What is plausible but remains an inference

Because the GLV method authors are **Certicom Research** researchers and their work highlights the efficiency advantages of curves with structures like secp256k1’s (y² = x³ + b), it is *plausible* that Certicom/SECG curve selections were influenced by these efficiency considerations. citeturn34view0turn35view0turn10view1

However, the leap from “researchers published relevant acceleration techniques” to “they created the exact secp256k1 parameters” is **not documented explicitly** in the SEC 2 documents examined. The standards themselves do not state “this curve was created by X,” and the research paper is not a parameter-generation memo.

### Individuals often suggested in secondary discussions, and what the primary record supports

Neal Koblitz: Primary sources support Koblitz’s role in proposing key ideas (ECC; special curves), and SEC 2 cites his work as background, but SEC 2 does **not** attribute secp256k1’s exact parameter set to him. citeturn10view1turn33search1turn35view0

Victor S. Miller: Similar; credited for ECC’s origin story, not for secp256k1’s parameter set. citeturn12search2

Certicom researchers (e.g., Scott Vanstone; Gallant; Lambert): GLV is a Certicom-authored paper relevant to endomorphisms; SEC 2 v2.0 cites it. This establishes strong technical adjacency, but still not direct attribution of secp256k1 parameter authorship. citeturn34view0turn10view1

Daniel R. L. Brown: Listed as contact for SEC 2 v2.0, but “contact” ≠ “creator” of the curve parameters, and no explicit authorship claim is made on that basis. citeturn43view1turn35view0

## Bitcoin and libsecp256k1 history referencing curve origin

### Bitcoin’s earliest code treated secp256k1 as an external named standard curve

In Bitcoin v0.1-era code (as preserved in a public repository), the `CKey` constructor creates an OpenSSL EC key by calling:

`EC_KEY_new_by_curve_name(NID_secp256k1);`

This demonstrates that Bitcoin selected secp256k1 by **name/identifier**, relying on OpenSSL’s built-in named-curve registry rather than re-specifying domain parameters. citeturn28view0

This is consistent with the later IETF framing in RFC 4492 that the named curve set is “specified in SEC 2,” i.e., Bitcoin used a curve already standardized elsewhere. citeturn41view0

### libsecp256k1 focuses on the curve but does not (in the examined materials) provide parameter authorship

The libsecp256k1 code integrated into Bitcoin (and maintained in the standalone repository) includes file headers attributing the *library implementation* to Pieter Wuille and others (e.g., copyright notices in the C source). citeturn20search19turn42search9

The library documentation emphasizes that it is a high-assurance implementation “on the secp256k1 elliptic curve” and references the curve equation y² = x³ + 7 as an implementation detail, but this describes *what* curve is implemented, not *who created* the standardized parameters. citeturn18view0

## Competing claims, ambiguity, and how authoritative sources treat authorship

### The dominant ambiguity

The most important ambiguity is simply that **the standards documents that define secp256k1 do not name an individual creator of the parameter set**. They attribute the standard to **Certicom Research** and embed secp256k1 as one item among many recommended curves. citeturn43view0turn11view1turn35view0

As a result, many secondary discussions “fill the gap” by attaching the curve to individuals associated with adjacent concepts (Koblitz; endomorphism researchers). That may be reasonable as technical history, but it is not the same as a primary authorship claim.

### Common misattribution: “NIST created secp256k1”

Some non-authoritative sources claim (incorrectly) that secp256k1 was “set by NIST.” This conflicts with multiple authoritative signals:

SEC 2 v1.0 (2000) defines secp256k1 under **Certicom Research / Certicom Corp.** citeturn43view0turn11view1  
The IETF’s RFC 4492 lists secp256k1 among curves “specified in SEC 2.” citeturn41view0  
By contrast, RFC 5480 discusses NIST-recommended curves as a set that does not include secp256k1 (reflecting that secp256k1 is not among NIST’s prime-field “P-” curves). citeturn39view0  
An example of the misattribution appears in a low-quality blog source that explicitly asserts NIST set secp256k1. citeturn15search12

### Other confusing statements: “SECG proposed it in 2009”

Some academic/engineering writing claims secp256k1 was proposed by SECG in 2009. The primary SEC 2 v1.0 publication date (Sept 20, 2000) contradicts this; SEC 2 v2.0 is dated 2010, but secp256k1 clearly exists in SEC 2 v1.0. citeturn43view0turn11view1turn20search14

### A concise source comparison table

| Source (primary/official first) | What it establishes about secp256k1 | Attribution given | Date | Confidence for “who created secp256k1 parameters?” |
|---|---|---|---|---|
| **SEC 2 v1.0: Recommended Elliptic Curve Domain Parameters** citeturn43view0turn11view1 | First accessible publication found that **defines** secp256k1 parameters | “Certicom Research”; © Certicom Corp.; no named author | 2000-09-20 | **High confidence** that Certicom/SECG published it; **low** for any individual |
| **SEC 2 v2.0** citeturn43view1turn35view0 | Re-publishes secp256k1 parameters; cites modern references | “Certicom Research”; contact Daniel R. L. Brown; © Certicom Corp. | 2010-01-27 | Same: organizational attribution only |
| **RFC 4492 (TLS ECC)** citeturn41view0 | Lists **secp256k1** and says named curves are “specified in SEC 2” | RFC authors (Blake-Wilson et al.); references SEC 2 | 2006-05 | High for “SEC 2 is definitional source”; not about individual creation |
| **Gallant–Lambert–Vanstone (CRYPTO 2001)** citeturn34view0turn10view1 | Explains efficient endomorphisms on curve families including y²=x³+b over prime fields (relevant to secp256k1 family) | Individual paper authors; Certicom Research affiliation | 2001 | Medium relevance to *why* such curves exist; **does not attribute** specific parameters |
| **Bitcoin v0.1 code** citeturn28view0 | Bitcoin selected curve by OpenSSL name **NID_secp256k1** (did not define parameters) | Satoshi Nakamoto (software author), but not curve creator | 2009 | High for Bitcoin’s usage; not about curve authorship |
| **OID registries (certicom arc)** citeturn29search17turn36search6 | Administrative namespace ties “secp256k1” OID to certicom(132) and SEC 2 | Registry wording, not inventor attribution | (varies) | Supports Certicom/SECG association; not individual creator |

## Timeline of the most defensible provenance trail

```mermaid
timeline
    title secp256k1 provenance trail (what is documented vs. inferred)
    1980s : ECC proposed (general concept) by Koblitz/Miller (not secp256k1 parameters)
    1991-1992 : Koblitz publishes on CM/special curves (conceptual ancestry for "Koblitz curve" idea)
    1998-09-20 : ANSI X9.62 working draft exists; no "secp256k1" token found
    2000-09-20 : SEC 2 v1.0 published by Certicom Research; secp256k1 parameters defined
    2001 : GLV paper (Certicom Research) publishes efficient-endomorphism method for special curve families
    2006-05 : RFC 4492 lists secp256k1; states named curves are specified in SEC 2
    2009 : Bitcoin v0.1 uses OpenSSL NID_secp256k1 (selects named curve)
    2010-01-27 : SEC 2 v2.0 republishes parameters; names a contact but not a creator
    2013+ : libsecp256k1 implementation work (e.g., Pieter Wuille copyright in code)
```

## Bottom line

If “original creator” means **the first entity that publicly defined and published the exact secp256k1 domain parameters used by Bitcoin**, the best-supported answer from primary sources is:

**Certicom Research / the SECG standards process (under Certicom Corp.) published secp256k1 as part of SEC 2, with the earliest accessible specification dated September 20, 2000.** citeturn43view0turn11view1turn41view0

If “original creator” means **the mathematician whose research ideas led to the family/type of curve**, then **Neal Koblitz** (for “Koblitz curves”/CM curves) and **Gallant–Lambert–Vanstone** (for efficient endomorphisms) are central to the intellectual background, but **no primary source examined directly credits any single person with choosing the exact secp256k1 parameters** (p, a, b, G, n, h) as standardized. citeturn35view0turn34view0turn10view1

```text
Key primary URLs (for direct inspection)
https://www.secg.org/SEC2-Ver-1.0.pdf
https://www.secg.org/sec2-v2.pdf
https://datatracker.ietf.org/doc/rfc4492/
https://link.springer.com/content/pdf/10.1007/3-540-44647-8_11.pdf
https://raw.githubusercontent.com/fkysly/bitcoin0.1.0/master/key.h
```