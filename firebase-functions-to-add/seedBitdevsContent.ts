import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

/**
 * One-shot seed for Philly BitDevs.
 * Call once via HTTPS GET with ?secret=... matching the shared SEED_SECRET
 * (from functions/.env, same secret used by seedCourseConfig / seedStudyGuides
 * / seedMembersContent).
 *
 * Writes the initial content list (all items with enabled:false — admin will
 * toggle on what they want) and seeds the admin npub.
 *
 * Re-running is safe: existing items are preserved; only items whose `id` is
 * new are added. The admin doc is upserted.
 */

// Initial admin (Brian) — same npub used for the math_academy hub admin.
const INITIAL_ADMIN_NPUB = 'npub12eml5kmtrjmdt0h8shgg32gye5yqsf2jha6a70jrqt82q9d960sspky99g';

const SEED_ITEMS = [
  // ===== bitcoindev archive =====
  { id: 'covenants', title: 'Covenants', description: '14 proposals (CTV, CSFS, OP_CAT, MATT, APO, OP_VAULT, …), 7 use cases, the OP_RETURN war, and Consensus Cleanup. Mailing-list debates and BitcoinTalk threads.', category: 'protocol-research', hosting: 'external', url: 'https://covenants.magicinternetmath.com', sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/06-covenants-complete.html', enabled: false, order: 10 },
  { id: 'post-quantum', title: 'Post-Quantum Bitcoin', description: 'BIP-360/P2QRH, QRAMP, algorithm agility, SPHINCS+/Falcon, hash-based sigs, the legacy-coin debate.', category: 'protocol-research', hosting: 'internal', url: '/content/post-quantum/', sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/07-post-quantum-complete.html', enabled: false, order: 20 },
  { id: 'relay-fees', title: 'Relay & Fees', description: 'RBF, TRUC/V3, package relay, P2A, cluster mempool, CPFP, pinning, dust, free relay, replacement cycling. The full-RBF saga.', category: 'protocol-research', hosting: 'internal', url: '/content/relay-fees/', sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/relay-fees.md', enabled: false, order: 30 },
  { id: 'signatures-crypto', title: 'Signatures & Crypto', description: 'Schnorr, Taproot, Tapscript, MuSig, FROST, CISA, adaptor sigs, DLEQ, silent payments, MAST, SegWit, Bech32, PSBTs, BIP324.', category: 'protocol-research', hosting: 'internal', url: '/content/signatures-crypto/', sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/signatures-crypto.md', enabled: false, order: 40 },
  { id: 'lightning-l2', title: 'Lightning & L2', description: 'HTLCs, PTLCs, channel jamming, splicing, dual funding, offers, onion messages, ecash, statechains, CSV, submarine swaps.', category: 'protocol-research', hosting: 'internal', url: '/content/lightning-l2/', sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/lightning-l2.md', enabled: false, order: 50 },
  { id: 'governance', title: 'Governance', description: 'BIP 3 activation, privatizing Core, BIP editors, the AI debate, objectionable content, censorship resistance.', category: 'protocol-research', hosting: 'internal', url: '/content/governance/', sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/governance.md', enabled: false, order: 60 },
  // ===== standalone deep-dives =====
  { id: 'binohash', title: 'Binohash', description: 'Curated research on the binohash construction.', category: 'protocol-research', hosting: 'internal', url: '/content/binohash/', sourcePath: '~/Claude/binohash/binohash_summary.html', enabled: false, order: 70 },
  { id: 'op-if-bitcoin', title: 'OP_IF in Bitcoin', description: 'Every script pattern, every transaction type, every protocol layer that uses opcode 0x63 — a complete reference.', category: 'reference', hosting: 'internal', url: '/content/op-if-bitcoin/', sourcePath: '~/Claude/op-if-bitcoin/op-if-bitcoin.html', enabled: false, order: 80 },
  { id: 'secp256k1-origin', title: 'Who Originally Created secp256k1', description: 'Deep research on the origin of Bitcoin\'s elliptic curve.', category: 'protocol-research', hosting: 'internal', url: '/content/secp256k1-origin/', sourcePath: '~/Claude/deep-research-report.md', enabled: false, order: 90 },
  // ===== external MIM dev sites =====
  { id: 'btc-atlas', title: 'BTC Atlas', description: 'Interactive topic explorer — 70 topics across 5 sources, searchable and filterable.', category: 'tool', hosting: 'external', url: 'https://btc-atlas.magicinternetmath.com', sourcePath: null, enabled: false, order: 100 },
];

export const seedBitdevsContent = functions.https.onRequest(async (req, res) => {
  const expected = process.env.SEED_SECRET || (functions.config().seed?.secret as string | undefined);
  const provided = (req.query.secret as string | undefined);
  if (!expected) {
    console.error('SECURITY: SEED_SECRET not configured. Add SEED_SECRET=xxx to .env file');
    res.status(500).send('Server configuration error: SEED_SECRET not configured');
    return;
  }
  if (!provided || provided !== expected) {
    res.status(401).send('Unauthorized');
    return;
  }

  const db = admin.firestore();
  const docRef = db.doc('bitdevsConfig/content');
  const existing = (await docRef.get()).data();
  const existingItems: any[] = Array.isArray(existing?.items) ? existing!.items : [];
  const existingIds = new Set(existingItems.map(i => i.id));
  const newItems = SEED_ITEMS.filter(i => !existingIds.has(i.id));
  const merged = [...existingItems, ...newItems];

  await docRef.set({
    items: merged,
    lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: 'seed',
  });

  // Seed the initial admin
  await db.collection('bitdevsConfig/config/admins').doc(INITIAL_ADMIN_NPUB).set({
    npub: INITIAL_ADMIN_NPUB,
    addedAt: admin.firestore.FieldValue.serverTimestamp(),
    addedBy: 'seed',
  }, { merge: true });

  res.status(200).json({
    ok: true,
    seededItems: newItems.map(i => i.id),
    totalItems: merged.length,
    adminSeeded: INITIAL_ADMIN_NPUB,
  });
});
