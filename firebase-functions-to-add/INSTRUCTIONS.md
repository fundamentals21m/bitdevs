# Firebase functions for Philly BitDevs

These three callables/HTTP functions live alongside the existing
`magic-internet-math` Firebase project (same Firebase project — new
collection: `bitdevsConfig`). They cannot be deployed from this directory;
per your project rules, all function changes go through
`~/Claude/dev-repos/math_academy_dev/firebase/functions/src/` and are
deployed from there.

## What's in this folder

- `bitdevsContent.ts` — runtime callables:
  - `getBitdevsContent()` — public read of the curated list
  - `updateBitdevsContent({ items })` — admin-only write of the full list
  - `isBitdevsAdmin({ npub })` — used by `admin.html` to gate the UI
- `seedBitdevsContent.ts` — one-shot HTTPS seed function. Adds new items to
  the list (preserving anything already there) and seeds the initial admin
  npub.

## Steps to deploy

1. **Copy the files into the dev repo:**
   ```bash
   cp ~/Claude/bitdevs/firebase-functions-to-add/bitdevsContent.ts \
      ~/Claude/dev-repos/math_academy_dev/firebase/functions/src/

   cp ~/Claude/bitdevs/firebase-functions-to-add/seedBitdevsContent.ts \
      ~/Claude/dev-repos/math_academy_dev/firebase/functions/src/
   ```

2. **Wire them up in `index.ts`:**
   Add to `~/Claude/dev-repos/math_academy_dev/firebase/functions/src/index.ts`:
   ```ts
   export { getBitdevsContent, updateBitdevsContent, isBitdevsAdmin } from './bitdevsContent';
   export { seedBitdevsContent } from './seedBitdevsContent';
   ```

3. **Set the seed secret:**
   ```bash
   cd ~/Claude/dev-repos/math_academy_dev/firebase
   firebase functions:config:set bitdevs.seed_secret="$(openssl rand -hex 24)"
   # write down the value — you'll curl it once
   ```

4. **Deploy:**
   ```bash
   cd ~/Claude/dev-repos/math_academy_dev/firebase
   firebase deploy --only functions:getBitdevsContent,functions:updateBitdevsContent,functions:isBitdevsAdmin,functions:seedBitdevsContent
   ```

5. **Run the seed once:**
   ```bash
   curl "https://us-central1-magic-internet-math-96630.cloudfunctions.net/seedBitdevsContent?secret=$BITDEVS_SEED_SECRET"
   ```
   This writes the initial item list to `bitdevsConfig/content` and seeds
   Brian's npub as the initial admin.

## Auth model

- `requireAuth(context)` reads `context.auth.token.npub`. This depends on
  the existing `nostrAuth` token issuer — no changes needed there.
- Admin = a doc exists at `bitdevsConfig/config/admins/{npub}`.
- Initial admin npub is hardcoded in `seedBitdevsContent.ts`. To add more,
  call `setDoc(bitdevsConfig/config/admins/<npub>, {...})` from a
  privileged context, or extend with an `addBitdevsAdmin` callable later.

## Firestore security rules

Add to your existing `firestore.rules` to lock writes:

```
match /bitdevsConfig/content {
  allow read: if true;
  allow write: if false; // writes go through callable only
}
match /bitdevsConfig/config/admins/{npub} {
  allow read, write: if false; // server-side only
}
```
(Adjust if you want public reads to go straight to Firestore instead of
through the callable; current setup uses the callable.)
