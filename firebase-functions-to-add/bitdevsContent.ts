import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

/**
 * Philly BitDevs content config.
 *
 * Storage:
 *   bitdevsConfig/content     — single doc, holds the full ordered list of items
 *   bitdevsConfig/admins/{npub} — one doc per admin, presence = is admin
 *
 * Schema for an item:
 *   { id, title, description, category, hosting, url, sourcePath, enabled, order }
 */

interface BitdevsItem {
  id: string;
  title: string;
  description: string;
  category: 'protocol-research' | 'reference' | 'guide' | 'tool';
  hosting: 'internal' | 'external';
  url: string;
  sourcePath?: string | null;
  enabled: boolean;
  order: number;
}

const CONTENT_DOC = 'bitdevsConfig/content';
const ADMINS_COLLECTION = 'bitdevsConfig/config/admins';

async function isBitdevsAdminNpub(npub: string): Promise<boolean> {
  if (!npub || typeof npub !== 'string') return false;
  const doc = await admin.firestore().collection(ADMINS_COLLECTION).doc(npub).get();
  return doc.exists;
}

function requireAuth(context: functions.https.CallableContext): string {
  const npub = (context.auth?.token as any)?.npub;
  if (!npub) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in with Nostr first.');
  }
  return npub;
}

/**
 * Public read — anyone can fetch the published content list.
 */
export const getBitdevsContent = functions.https.onCall(async () => {
  const doc = await admin.firestore().doc(CONTENT_DOC).get();
  const data = doc.exists ? doc.data() : null;
  return { items: (data?.items as BitdevsItem[]) ?? [] };
});

/**
 * Admin-only — replace the full content list.
 * Caller must be authenticated as Nostr and have a doc in ADMINS_COLLECTION.
 */
export const updateBitdevsContent = functions.https.onCall(async (data, context) => {
  const npub = requireAuth(context);
  const isAdmin = await isBitdevsAdminNpub(npub);
  if (!isAdmin) {
    throw new functions.https.HttpsError('permission-denied', 'Not a bitdevs admin.');
  }
  const items = data?.items;
  if (!Array.isArray(items)) {
    throw new functions.https.HttpsError('invalid-argument', '`items` must be an array.');
  }
  // Validate each item
  for (const item of items as BitdevsItem[]) {
    if (typeof item.id !== 'string' || !item.id) {
      throw new functions.https.HttpsError('invalid-argument', 'Each item needs a string `id`.');
    }
    if (item.hosting !== 'internal' && item.hosting !== 'external') {
      throw new functions.https.HttpsError('invalid-argument', `Item ${item.id}: hosting must be 'internal' or 'external'.`);
    }
  }
  await admin.firestore().doc(CONTENT_DOC).set({
    items,
    lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: npub,
  });
  return { ok: true };
});

/**
 * Public callable — checks if a given npub is a bitdevs admin.
 * (Used by the admin GUI to gate the UI.)
 */
export const isBitdevsAdmin = functions.https.onCall(async (data) => {
  const npub = data?.npub;
  return { isAdmin: await isBitdevsAdminNpub(npub) };
});
