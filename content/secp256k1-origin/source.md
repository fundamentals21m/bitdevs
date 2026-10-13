# Who Originally Created secp256k1

## Executive summary

The earliest **publicly accessible, formal specification** that defines the *named* curve **secp256k1** (including its exact field prime *p*, coefficients *a=0*, *b=7*, base point *G*, order *n*, and cofactor *h*) is **“SEC 2: Recommended Elliptic Curve Domain Parameters, Version 1.0” dated September 20, 2000**, attributed on its cover to **“Certicom Research”** (with a Certicom mailing-list contact), and copyrighted by **Certicom Corp.** <sup class="cite">[<a href="#src-1">1</a>]</sup>

Across the primary SECG/Certicom documents examined (SEC 2 v1.0 and the later SEC 2 v2.0 dated January 27, 2010), there is **no explicit statement naming an individual inventor/author as “the creator” of the secp256k1 parameters**. Instead, the documents present the curve as part of a *standards* publication under **Certicom Research / SECG** auspices, and SEC 2 v2.0 provides an individual **contact** (Daniel R. L. Brown) but still does not claim he (or anyone else) authored the curve parameters. <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

Academic work most directly connected to why **secp256k1 is “special”** focuses on **classes of curves with efficiently computable endomorphisms** (and on “Koblitz curves” and related CM/endomorphism ideas). The key primary paper in the SEC 2 v2.0 reference list—**Gallant, Lambert, Vanstone (CRYPTO 2001)**—is authored by **Certicom Research** researchers and explains endomorphism-based speedups on certain curve families, including prime-field curves of the form **y² = x³ + b** (the same family as secp256k1’s y² = x³ + 7). However, this paper **does not claim authorship of secp256k1’s specific parameters**; it is better read as technical background that makes such curves attractive. <sup class="cite">[<a href="#src-3">3</a>, <a href="#src-2">2</a>]</sup>

Historical evidence from Bitcoin’s own early source code shows that Bitcoin did **not** define secp256k1’s parameters itself; instead, it selected the curve by name via OpenSSL’s **NID_secp256k1** identifier, demonstrating that Bitcoin treated secp256k1 as an **external standardized curve** (ultimately from the SEC 2 family). <sup class="cite">[<a href="#src-4">4</a>]</sup>

The most rigorously supportable attribution, therefore, is: **secp256k1 was standardized and published by Certicom Research / the SECG ecosystem, and the public record does not identify a single individual as the “original creator” of its exact parameters.** Claims assigning creation to a named individual (e.g., Neal Koblitz, Scott Vanstone) are generally **inferences from adjacent research (Koblitz curves; endomorphism acceleration) rather than direct primary attribution** in the standards documents that actually define secp256k1.

## Earliest published definition of secp256k1

The earliest publicly accessible document found that **defines secp256k1 explicitly as a named curve with concrete domain parameters** is:

**SEC 2: Recommended Elliptic Curve Domain Parameters, Version 1.0 (September 20, 2000).** <sup class="cite">[<a href="#src-1">1</a>]</sup>

Within SEC 2 v1.0, secp256k1 appears under **“Recommended Parameters secp256k1”** in the section for 256-bit prime-field curves, and the document states that these are the elliptic curve domain parameters “associated with a Koblitz curve secp256k1,” then enumerates the sextuple *(p, a, b, G, n, h)*. <sup class="cite">[<a href="#src-1">1</a>]</sup>

A critical negative finding (supporting SEC 2 as the “first definitional source” in the accessible public record): the **ANSI X9.62-1998 working draft** (September 20, 1998) does **not** contain “secp256k1” (nor even “secp256…” as a token), indicating that—at least in that draft form—the secp256k1 named curve was not defined there. <sup class="cite">[<a href="#src-5">5</a>]</sup>

**Unverified earlier drafts:** A modern secondary source (a recent engineering paper) cites a **“SEC2-Ver-0.6 (1999)”** technical report, implying earlier internal/working versions may have existed. However, this report could not be located as a verifiable, accessible primary artifact in the research above, so it cannot be used to establish earlier public authorship or parameter provenance. <sup class="cite">[<a href="#src-6">6</a>]</sup>

## Authorship and attribution in SECG/Certicom SEC 2 and related documents

### What SEC 2 v1.0 and v2.0 do say

The cover of **SEC 2 v1.0 (Sept 20, 2000)** attributes the document to **“Certicom Research”**, provides a contact mailing list, and asserts **©2000 Certicom Corp.** <sup class="cite">[<a href="#src-1">1</a>]</sup>

The cover of **SEC 2 v2.0 (Jan 27, 2010)** likewise attributes the document to **“Certicom Research”**, lists an individual as **contact** (Daniel R. L. Brown), and asserts **©2010 Certicom Corp.** <sup class="cite">[<a href="#src-2">2</a>]</sup>

These are the strongest primary statements attached to the *publication* itself. Notably, neither cover uses wording such as “authored by X” for the curve parameters; the attribution is organizational (“Certicom Research”) plus a contact person (v2.0). <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

### What SEC 2 v1.0 and v2.0 do *not* say

In the portions reviewed, SEC 2 does **not** provide a named individual “creator” of the secp256k1 parameter set. Instead, it standardizes the parameter values and labels them as recommended parameters (and, specifically, “associated with a Koblitz curve”). <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

This is important because, for many other standard curves, one can sometimes find a documented generation procedure (notably for “verifiably random” curves). SEC 2 explicitly distinguishes between **Koblitz-associated parameters** and **verifiably random parameters** (e.g., secp256k1 vs secp256r1), but does not provide a comparable “seed” or “verifiably chosen” derivation trail for secp256k1 in the same way it does for some “r1” curves. <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

### How authoritative Internet standards treat SEC 2 authorship

The IETF’s TLS ECC RFC **4492 (May 2006)** enumerates supported named curves—including **secp256k1**—and explicitly states: “**The named curves defined here are those specified in SEC 2**.” This positions SEC 2 as the definitional source for secp256k1 in Internet protocol contexts, without naming an individual originator. <sup class="cite">[<a href="#src-7">7</a>]</sup>

## Academic and Certicom research context for “Koblitz curves” and endomorphism-special curves

A major source of confusion in “who created secp256k1” discussions is the name “Koblitz curve.” There are at least three layers:

The foundational proposals of **elliptic-curve cryptography** are historically credited to **Neal Koblitz** and **Victor S. Miller** in the mid-1980s (general ECC, not secp256k1 as a standardized parameter set). <sup class="cite">[<a href="#src-8">8</a>, <a href="#src-9">9</a>]</sup>

“Koblitz curves” as a special class of curves historically connect to work by **Neal Koblitz** on curves with special structure exploitable for efficiency—often discussed in terms of Frobenius endomorphisms and CM properties. SEC 2 v2.0’s reference list explicitly cites Koblitz’s work in this area. <sup class="cite">[<a href="#src-2">2</a>, <a href="#src-10">10</a>]</sup>

A separate (but related) efficiency stream is **endomorphism-based scalar multiplication** on curves with efficiently computable endomorphisms, most famously the **GLV method** by **Robert P. Gallant, Robert J. Lambert, and Scott A. Vanstone** (with affiliations including **Certicom Research**). This paper is directly relevant because it gives prime-field examples where an efficiently computable endomorphism exists on curves of form **y² = x³ + b**. <sup class="cite">[<a href="#src-3">3</a>, <a href="#src-2">2</a>]</sup>

In the GLV paper, one explicit example for prime fields is:

> “Let p ≡ 1 (mod 3) … consider the elliptic curve E2 : y² = x³ + b …” (Example 4)

This is structurally the same curve family as secp256k1 (which has **a=0, b=7**). <sup class="cite">[<a href="#src-3">3</a>, <a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

SEC 2 itself ties secp256k1 to this conceptual bucket by labeling it “associated with a Koblitz curve,” reinforcing that its intended distinguishing feature is algebraic structure enabling efficiency. <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

Crucially, none of these academic references—Koblitz’s CM curves, or GLV’s efficient endomorphisms—constitute a primary claim that the named individuals selected *this exact prime p, generator G, and order n* as standardized in SEC 2. They establish **technical ancestry**, not **parameter authorship**.

## Historical evidence connecting individuals to creation or selection of the specific secp256k1 parameters

### What can be supported directly from primary sources

The strongest direct evidence about “who” is organizational rather than individual:

The curve parameters are published in a standards document attributed to **Certicom Research** (under SEC/SECG branding), with **Certicom Corp** copyright. <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

The curve’s object identifier **1.3.132.0.10** is within an arc labeled **certicom(132)**, and OID registries describe it as the “SEC 2” recommended elliptic curve domain “secp256k1,” further tying administrative ownership/registration to the Certicom namespace. <sup class="cite">[<a href="#src-11">11</a>, <a href="#src-12">12</a>]</sup>

SECG itself describes the group as an **industry consortium founded in 1998** to develop cryptographic standards, which is consistent with standards emerging from a committee process rather than an individually authored curve. <sup class="cite">[<a href="#src-13">13</a>]</sup>

### What is plausible but remains an inference

Because the GLV method authors are **Certicom Research** researchers and their work highlights the efficiency advantages of curves with structures like secp256k1’s (y² = x³ + b), it is *plausible* that Certicom/SECG curve selections were influenced by these efficiency considerations. <sup class="cite">[<a href="#src-3">3</a>, <a href="#src-2">2</a>]</sup>

However, the leap from “researchers published relevant acceleration techniques” to “they created the exact secp256k1 parameters” is **not documented explicitly** in the SEC 2 documents examined. The standards themselves do not state “this curve was created by X,” and the research paper is not a parameter-generation memo.

### Individuals often suggested in secondary discussions, and what the primary record supports

Neal Koblitz: Primary sources support Koblitz’s role in proposing key ideas (ECC; special curves), and SEC 2 cites his work as background, but SEC 2 does **not** attribute secp256k1’s exact parameter set to him. <sup class="cite">[<a href="#src-2">2</a>, <a href="#src-10">10</a>]</sup>

Victor S. Miller: Similar; credited for ECC’s origin story, not for secp256k1’s parameter set. <sup class="cite">[<a href="#src-8">8</a>, <a href="#src-9">9</a>]</sup>

Certicom researchers (e.g., Scott Vanstone; Gallant; Lambert): GLV is a Certicom-authored paper relevant to endomorphisms; SEC 2 v2.0 cites it. This establishes strong technical adjacency, but still not direct attribution of secp256k1 parameter authorship. <sup class="cite">[<a href="#src-3">3</a>, <a href="#src-2">2</a>]</sup>

Daniel R. L. Brown: Listed as contact for SEC 2 v2.0, but “contact” ≠ “creator” of the curve parameters, and no explicit authorship claim is made on that basis. <sup class="cite">[<a href="#src-2">2</a>]</sup>

## Bitcoin and libsecp256k1 history referencing curve origin

### Bitcoin’s earliest code treated secp256k1 as an external named standard curve

In Bitcoin v0.1-era code (as preserved in a public repository), the `CKey` constructor creates an OpenSSL EC key by calling:

`EC_KEY_new_by_curve_name(NID_secp256k1);`

This demonstrates that Bitcoin selected secp256k1 by **name/identifier**, relying on OpenSSL’s built-in named-curve registry rather than re-specifying domain parameters. <sup class="cite">[<a href="#src-4">4</a>]</sup>

This is consistent with the later IETF framing in RFC 4492 that the named curve set is “specified in SEC 2,” i.e., Bitcoin used a curve already standardized elsewhere. <sup class="cite">[<a href="#src-7">7</a>]</sup>

### libsecp256k1 focuses on the curve but does not (in the examined materials) provide parameter authorship

The libsecp256k1 code integrated into Bitcoin (and maintained in the standalone repository) includes file headers attributing the *library implementation* to Pieter Wuille and others (e.g., copyright notices in the C source). <sup class="cite">[<a href="#src-14">14</a>]</sup>

The library documentation emphasizes that it is a high-assurance implementation “on the secp256k1 elliptic curve” and references the curve equation y² = x³ + 7 as an implementation detail, but this describes *what* curve is implemented, not *who created* the standardized parameters. <sup class="cite">[<a href="#src-15">15</a>]</sup>

## Competing claims, ambiguity, and how authoritative sources treat authorship

### The dominant ambiguity

The most important ambiguity is simply that **the standards documents that define secp256k1 do not name an individual creator of the parameter set**. They attribute the standard to **Certicom Research** and embed secp256k1 as one item among many recommended curves. <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-2">2</a>]</sup>

As a result, many secondary discussions “fill the gap” by attaching the curve to individuals associated with adjacent concepts (Koblitz; endomorphism researchers). That may be reasonable as technical history, but it is not the same as a primary authorship claim.

### Common misattribution: “NIST created secp256k1”

Some non-authoritative sources claim (incorrectly) that secp256k1 was “set by NIST.” This conflicts with multiple authoritative signals:

SEC 2 v1.0 (2000) defines secp256k1 under **Certicom Research / Certicom Corp.** <sup class="cite">[<a href="#src-1">1</a>]</sup>  
The IETF’s RFC 4492 lists secp256k1 among curves “specified in SEC 2.” <sup class="cite">[<a href="#src-7">7</a>]</sup>  
By contrast, RFC 5480 discusses NIST-recommended curves as a set that does not include secp256k1 (reflecting that secp256k1 is not among NIST’s prime-field “P-” curves). <sup class="cite">[<a href="#src-16">16</a>]</sup>  
An example of the misattribution appears in a low-quality blog source that explicitly asserts NIST set secp256k1. <sup class="cite">[<a href="#src-17">17</a>]</sup>

### Other confusing statements: “SECG proposed it in 2009”

Some academic/engineering writing claims secp256k1 was proposed by SECG in 2009. The primary SEC 2 v1.0 publication date (Sept 20, 2000) contradicts this; SEC 2 v2.0 is dated 2010, but secp256k1 clearly exists in SEC 2 v1.0. <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-18">18</a>]</sup>

### A concise source comparison table

| Source (primary/official first) | What it establishes about secp256k1 | Attribution given | Date | Confidence for “who created secp256k1 parameters?” |
|---|---|---|---|---|
| **SEC 2 v1.0: Recommended Elliptic Curve Domain Parameters** <sup class="cite">[<a href="#src-1">1</a>]</sup> | First accessible publication found that **defines** secp256k1 parameters | “Certicom Research”; © Certicom Corp.; no named author | 2000-09-20 | **High confidence** that Certicom/SECG published it; **low** for any individual |
| **SEC 2 v2.0** <sup class="cite">[<a href="#src-2">2</a>]</sup> | Re-publishes secp256k1 parameters; cites modern references | “Certicom Research”; contact Daniel R. L. Brown; © Certicom Corp. | 2010-01-27 | Same: organizational attribution only |
| **RFC 4492 (TLS ECC)** <sup class="cite">[<a href="#src-7">7</a>]</sup> | Lists **secp256k1** and says named curves are “specified in SEC 2” | RFC authors (Blake-Wilson et al.); references SEC 2 | 2006-05 | High for “SEC 2 is definitional source”; not about individual creation |
| **Gallant–Lambert–Vanstone (CRYPTO 2001)** <sup class="cite">[<a href="#src-3">3</a>, <a href="#src-2">2</a>]</sup> | Explains efficient endomorphisms on curve families including y²=x³+b over prime fields (relevant to secp256k1 family) | Individual paper authors; Certicom Research affiliation | 2001 | Medium relevance to *why* such curves exist; **does not attribute** specific parameters |
| **Bitcoin v0.1 code** <sup class="cite">[<a href="#src-4">4</a>]</sup> | Bitcoin selected curve by OpenSSL name **NID_secp256k1** (did not define parameters) | Satoshi Nakamoto (software author), but not curve creator | 2009 | High for Bitcoin’s usage; not about curve authorship |
| **OID registries (certicom arc)** <sup class="cite">[<a href="#src-11">11</a>, <a href="#src-12">12</a>]</sup> | Administrative namespace ties “secp256k1” OID to certicom(132) and SEC 2 | Registry wording, not inventor attribution | (varies) | Supports Certicom/SECG association; not individual creator |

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

**Certicom Research / the SECG standards process (under Certicom Corp.) published secp256k1 as part of SEC 2, with the earliest accessible specification dated September 20, 2000.** <sup class="cite">[<a href="#src-1">1</a>, <a href="#src-7">7</a>]</sup>

If “original creator” means **the mathematician whose research ideas led to the family/type of curve**, then **Neal Koblitz** (for “Koblitz curves”/CM curves) and **Gallant–Lambert–Vanstone** (for efficient endomorphisms) are central to the intellectual background, but **no primary source examined directly credits any single person with choosing the exact secp256k1 parameters** (p, a, b, G, n, h) as standardized. <sup class="cite">[<a href="#src-2">2</a>, <a href="#src-3">3</a>]</sup>

```text
Key primary URLs (for direct inspection)
https://www.secg.org/SEC2-Ver-1.0.pdf
https://www.secg.org/sec2-v2.pdf
https://datatracker.ietf.org/doc/rfc4492/
https://link.springer.com/content/pdf/10.1007/3-540-44647-8_11.pdf
https://raw.githubusercontent.com/fkysly/bitcoin0.1.0/master/key.h
```

## Sources

<p class="sources-note">Citation links were lost when this report was exported. They were reconstructed on 2026-10-13: each linked source was checked against the claim it supports. Entries without a link are sources the original report cited that could not be re-identified.</p>

<ol class="sources">
<li id="src-1">Certicom Research, <em>SEC 2: Recommended Elliptic Curve Domain Parameters</em>, Version 1.0 (Sept 20, 2000). <a href="https://www.secg.org/SEC2-Ver-1.0.pdf">https://www.secg.org/SEC2-Ver-1.0.pdf</a></li>
<li id="src-2">Certicom Research, <em>SEC 2: Recommended Elliptic Curve Domain Parameters</em>, Version 2.0 (Jan 27, 2010). <a href="https://www.secg.org/sec2-v2.pdf">https://www.secg.org/sec2-v2.pdf</a></li>
<li id="src-3">R. Gallant, R. Lambert, S. Vanstone, “Faster Point Multiplication on Elliptic Curves with Efficient Endomorphisms,” CRYPTO 2001. <a href="https://doi.org/10.1007/3-540-44647-8_11">https://doi.org/10.1007/3-540-44647-8_11</a></li>
<li id="src-4">Bitcoin v0.1.0 source, <code>key.h</code> (2009). <a href="https://github.com/fkysly/bitcoin0.1.0/blob/master/key.h">https://github.com/fkysly/bitcoin0.1.0/blob/master/key.h</a></li>
<li id="src-5" class="src-missing">ANSI X9.62-1998 working draft (Sept 20, 1998). Link not recoverable from the original export; ANSI does not host the draft publicly.</li>
<li id="src-6" class="src-missing">Secondary engineering paper citing “SEC2-Ver-0.6 (1999)”. Original link not recoverable from the export; the paper could not be re-identified.</li>
<li id="src-7">RFC 4492, <em>Elliptic Curve Cryptography (ECC) Cipher Suites for TLS</em> (May 2006). <a href="https://www.rfc-editor.org/rfc/rfc4492">https://www.rfc-editor.org/rfc/rfc4492</a></li>
<li id="src-8">V. S. Miller, “Use of Elliptic Curves in Cryptography,” CRYPTO ’85. <a href="https://doi.org/10.1007/3-540-39799-X_31">https://doi.org/10.1007/3-540-39799-X_31</a></li>
<li id="src-9">N. Koblitz, “Elliptic Curve Cryptosystems,” <em>Mathematics of Computation</em> 48 (1987). <a href="https://doi.org/10.1090/S0025-5718-1987-0866109-5">https://doi.org/10.1090/S0025-5718-1987-0866109-5</a></li>
<li id="src-10">N. Koblitz, “CM-Curves with Good Cryptographic Properties,” CRYPTO ’91. <a href="https://doi.org/10.1007/3-540-46766-1_22">https://doi.org/10.1007/3-540-46766-1_22</a></li>
<li id="src-11">OID repository: 1.3.132.0.10 — “SEC 2” recommended elliptic curve domain (secp256k1). <a href="https://oid-base.com/get/1.3.132.0.10">https://oid-base.com/get/1.3.132.0.10</a></li>
<li id="src-12">Alvestrand OID registry: 1.3.132 — Certicom object identifiers. <a href="https://www.alvestrand.no/objectid/1.3.132.html">https://www.alvestrand.no/objectid/1.3.132.html</a></li>
<li id="src-13">Standards for Efficient Cryptography Group (SECG), “Purpose”. <a href="https://secg.org/">https://secg.org/</a></li>
<li id="src-14">libsecp256k1 source headers (e.g. <code>src/secp256k1.c</code>, © Pieter Wuille). <a href="https://github.com/bitcoin-core/secp256k1/blob/master/src/secp256k1.c">https://github.com/bitcoin-core/secp256k1/blob/master/src/secp256k1.c</a></li>
<li id="src-15">libsecp256k1 README. <a href="https://github.com/bitcoin-core/secp256k1">https://github.com/bitcoin-core/secp256k1</a></li>
<li id="src-16">RFC 5480, <em>Elliptic Curve Cryptography Subject Public Key Information</em> (March 2009). <a href="https://www.rfc-editor.org/rfc/rfc5480">https://www.rfc-editor.org/rfc/rfc5480</a></li>
<li id="src-17" class="src-missing">Low-quality blog asserting NIST set secp256k1. Original link not recoverable from the export; the post could not be re-identified.</li>
<li id="src-18" class="src-missing">Academic/engineering writing claiming SECG proposed secp256k1 in 2009. Original link not recoverable from the export; the source could not be re-identified.</li>
</ol>
