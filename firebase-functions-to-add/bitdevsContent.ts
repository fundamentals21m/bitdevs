import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

/**
 * Philly BitDevs content config.
 *
 * Storage:
 *   bitdevsConfig/content     — single doc; holds the full ordered list of items
 *                               and the editable page content (About, etc.)
 *   bitdevsConfig/admins/{npub} — one doc per admin, presence = is admin
 *
 * Schema:
 *   items: [ { id, title, description, category, url, sourcePath, enabled, order } ]
 *   pageContent: { about: string }   // markdown
 */

interface BitdevsItem {
  id: string;
  title: string;
  description: string;
  category: 'protocol-research' | 'reference' | 'guide' | 'tool';
  url: string;            // path under this site, e.g. /content/<id>/
  sourcePath?: string | null;
  enabled: boolean;
  order: number;
}

interface PageContent {
  about?: string;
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

async function requireAdmin(context: functions.https.CallableContext): Promise<string> {
  const npub = requireAuth(context);
  const isAdmin = await isBitdevsAdminNpub(npub);
  if (!isAdmin) {
    throw new functions.https.HttpsError('permission-denied', 'Not a bitdevs admin.');
  }
  return npub;
}

/**
 * Public read — anyone can fetch the published content list and page content.
 */
export const getBitdevsContent = functions.https.onCall(async () => {
  const doc = await admin.firestore().doc(CONTENT_DOC).get();
  const data = doc.exists ? doc.data() : null;
  return {
    items: (data?.items as BitdevsItem[]) ?? [],
    pageContent: (data?.pageContent as PageContent) ?? {},
  };
});

/**
 * Admin-only — replace the items list. Merges into the doc, preserving
 * pageContent and other fields.
 */
export const updateBitdevsContent = functions.https.onCall(async (data, context) => {
  const npub = await requireAdmin(context);
  const items = data?.items;
  if (!Array.isArray(items)) {
    throw new functions.https.HttpsError('invalid-argument', '`items` must be an array.');
  }
  for (const item of items as BitdevsItem[]) {
    if (typeof item.id !== 'string' || !item.id) {
      throw new functions.https.HttpsError('invalid-argument', 'Each item needs a string `id`.');
    }
    if (typeof item.url !== 'string' || !item.url) {
      throw new functions.https.HttpsError('invalid-argument', `Item ${item.id}: needs a string url.`);
    }
  }
  await admin.firestore().doc(CONTENT_DOC).set({
    items,
    lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: npub,
  }, { merge: true });
  return { ok: true };
});

/**
 * Admin-only — update editable page content (About, etc.). Partial: only
 * the keys provided in `pageContent` are written; other keys are preserved.
 */
export const updateBitdevsPageContent = functions.https.onCall(async (data, context) => {
  const npub = await requireAdmin(context);
  const incoming = (data?.pageContent ?? {}) as PageContent;
  if (typeof incoming !== 'object' || Array.isArray(incoming)) {
    throw new functions.https.HttpsError('invalid-argument', '`pageContent` must be an object.');
  }
  // Whitelist allowed fields to avoid arbitrary writes.
  const ALLOWED: (keyof PageContent)[] = ['about'];
  const update: Record<string, any> = {};
  for (const key of ALLOWED) {
    if (key in incoming) {
      const value = (incoming as any)[key];
      if (value !== null && typeof value !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', `pageContent.${key} must be a string.`);
      }
      update[`pageContent.${key}`] = value ?? '';
    }
  }
  if (Object.keys(update).length === 0) {
    throw new functions.https.HttpsError('invalid-argument', 'No allowed pageContent fields supplied.');
  }
  update.lastUpdated = admin.firestore.FieldValue.serverTimestamp();
  update.updatedBy = npub;
  await admin.firestore().doc(CONTENT_DOC).update(update);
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
