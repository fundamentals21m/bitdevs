# Philly BitDevs

Landing site for the Philly BitDevs Bitcoin developer meetup.

Deploys to **bitdevs.magicinternetmath.com**.

## What's here

- `index.html` — public landing page (about, next meeting, curated resources, contact)
- `admin.html` — Nostr-gated admin GUI to toggle which curated resources show on the landing page
- `styles/` — `main.css` copied from MIM hub; `hub.css` and `admin.css` are page-specific
- `scripts/` — vanilla JS, no build step
  - `content.js` — static seed list of curated dev resources (Firebase fallback)
  - `firebase-init.js`, `firebase-config.example.js` — copy `.example.js` to `firebase-config.js` and fill in
  - `nostrAuth.js` — copied from MIM, NIP-07 auth against `magic-internet-math` Firebase
  - `indexRenderer.js`, `adminRenderer.js`, `console-guard.js`
- `firebase-functions-to-add/` — TypeScript stubs to add to the existing
  `math_academy_dev/firebase/functions` codebase. See its `INSTRUCTIONS.md`.

## Local dev

No build step. Serve statically:

```bash
cd ~/Claude/bitdevs
python3 -m http.server 8000
# then open http://localhost:8000
```

Before opening, copy `scripts/firebase-config.example.js` to
`scripts/firebase-config.js` and fill in the `magic-internet-math` Firebase
project values (same ones the MIM hub uses).

## Architecture

- **Single Firebase project**: reuses `magic-internet-math`. New Firestore
  collection: `bitdevsConfig`.
- **Auth**: existing `nostrAuth` token issuer (NIP-07).
- **Admin gate**: a doc at `bitdevsConfig/config/admins/{npub}`.
- **Content**: a single doc at `bitdevsConfig/content` with `{ items: [...] }`.
  Admin GUI saves the entire list at once.

## Deployment (not yet wired up)

The site itself is ready to deploy as a Vercel static project. To finish
bringing it online:

1. Deploy the new Firebase functions per
   `firebase-functions-to-add/INSTRUCTIONS.md`.
2. Run the seed function once.
3. `vercel deploy --prod` from this directory.
4. Add `bitdevs.magicinternetmath.com` as a custom domain on the Vercel
   project (DNS via the domain registrar).

## Resources to host

The static seed (`scripts/content.js`) lists candidates pulled from
`~/.openclaw/workspace/memory/bitcoindev-archive/` and standalone deep-dives
(`~/Claude/binohash/`, `~/Claude/op-if-bitcoin/`,
`~/Claude/deep-research-report.md`). Items marked `hosting: 'internal'` need
their files copied into `content/<id>/` before the corresponding URL can
serve. Items marked `hosting: 'external'` link out to existing deploys
(e.g., `covenants.magicinternetmath.com`).
