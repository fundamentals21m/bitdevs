# CLAUDE.md — Philly BitDevs

## Site purpose

Landing site for the Philly BitDevs meetup at
`bitdevs.magicinternetmath.com`. Curated dev research from MIM
(`bitcoindev-archive`, `binohash`, `op-if-bitcoin`, etc.) is surfaced via an
admin-toggled list.

## Architecture

- Vanilla static site (no build step) — open `index.html` directly or serve with
  `python3 -m http.server 8000`.
- Reuses the **`magic-internet-math` Firebase project** (do NOT spin up a
  separate Firebase project). New Firestore collection: `bitdevsConfig`.
- Auth = existing MIM `nostrAuth.js` (verbatim copy with `AUTH_STORAGE_KEY`
  changed to `philly-bitdevs-nostr-auth`).

## Two pages

- `index.html` — public landing
- `admin.html` — Nostr-gated. Calls `isBitdevsAdmin({ npub })` to gate UI.

## Where to make changes

- Static site: edit files here in `~/Claude/bitdevs/`.
- Firebase functions: edit in `~/Claude/dev-repos/math_academy_dev/firebase/functions/src/`
  (NOT in `~/Claude/math_academy/`, which is production read-only). The
  bitdevs functions live in that codebase but read/write
  `bitdevsConfig` only.

## Adding/editing curated resources

Two paths:
1. **Via admin GUI** — sign in with admin npub at `/admin.html`, toggle
   enabled, edit fields, click Save. Stored in `bitdevsConfig/content`.
2. **Via static seed** — edit `scripts/content.js` (this is the fallback
   list and what `seedBitdevsContent` writes to Firestore on first run).

If a new item has `hosting: 'internal'`, the actual content must be copied
to `content/<id>/index.html` (or directory of files) before the URL works.

## Don't

- Don't introduce a new Firebase project.
- Don't add a build step. Plain HTML/CSS/JS.
- Don't edit `~/Claude/math_academy/` (production hub) or any of its
  files when working on this site.
- Don't deploy the firebase functions from this directory — they get
  added to the dev repo and deployed from there.
