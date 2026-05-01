/**
 * Static fallback list of curated dev content for Philly BitDevs.
 *
 * This is the seed list. The admin GUI lets you toggle `enabled` on each item
 * and edit metadata. The admin's saved state is stored in Firestore
 * (collection: bitdevsConfig, doc: content) and overrides this fallback at
 * runtime. This file is what the page falls back to if Firebase is
 * unreachable, and is also what `seedBitdevsContent` writes on first run.
 *
 * Field reference:
 *   id            stable slug, used in URLs and admin keys
 *   title         display title on cards
 *   description   one-paragraph blurb on the card
 *   category      one of: 'protocol-research' | 'guide' | 'reference' | 'tool'
 *   hosting       'internal' (file lives under /content/<id>/) or 'external' (link out)
 *   url           absolute URL for external; for internal, path under this site (e.g. /content/binohash/)
 *   sourcePath    (informational) where the source file currently lives on disk
 *   enabled       admin toggle — false by default, admin enables what they want hosted
 *   order         display order on the landing page
 */

export const CONTENT = [
  // ===== Bitcoindev archive (consolidated topic dossiers) =====
  {
    id: 'covenants',
    title: 'Covenants',
    description: '14 proposals (CTV, CSFS, OP_CAT, MATT, APO, OP_VAULT, …), 7 use cases, the OP_RETURN war, and Consensus Cleanup. Mailing-list debates and BitcoinTalk threads.',
    category: 'protocol-research',
    hosting: 'external',
    url: 'https://covenants.magicinternetmath.com',
    sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/06-covenants-complete.html',
    enabled: false,
    order: 10,
  },
  {
    id: 'post-quantum',
    title: 'Post-Quantum Bitcoin',
    description: 'BIP-360/P2QRH, QRAMP, algorithm agility, SPHINCS+/Falcon, hash-based sigs, the legacy-coin debate.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/post-quantum/',
    sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/07-post-quantum-complete.html',
    enabled: false,
    order: 20,
  },
  {
    id: 'relay-fees',
    title: 'Relay & Fees',
    description: 'RBF, TRUC/V3, package relay, P2A, cluster mempool, CPFP, pinning, dust, free relay, replacement cycling. The full-RBF saga.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/relay-fees/',
    sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/relay-fees.md',
    enabled: false,
    order: 30,
  },
  {
    id: 'signatures-crypto',
    title: 'Signatures & Crypto',
    description: 'Schnorr, Taproot, Tapscript, MuSig, FROST, CISA, adaptor sigs, DLEQ, silent payments, MAST, SegWit, Bech32, PSBTs, BIP324.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/signatures-crypto/',
    sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/signatures-crypto.md',
    enabled: false,
    order: 40,
  },
  {
    id: 'lightning-l2',
    title: 'Lightning & L2',
    description: 'HTLCs, PTLCs, channel jamming, splicing, dual funding, offers, onion messages, ecash, statechains, CSV, submarine swaps.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/lightning-l2/',
    sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/lightning-l2.md',
    enabled: false,
    order: 50,
  },
  {
    id: 'governance',
    title: 'Governance',
    description: 'BIP 3 activation, privatizing Core, BIP editors, the AI debate, objectionable content, censorship resistance.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/governance/',
    sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/governance.md',
    enabled: false,
    order: 60,
  },

  // ===== Standalone deep-dives =====
  {
    id: 'binohash',
    title: 'Binohash',
    description: 'Curated research on the binohash construction.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/binohash/',
    sourcePath: '~/Claude/binohash/binohash_summary.html',
    enabled: false,
    order: 70,
  },
  {
    id: 'op-if-bitcoin',
    title: 'OP_IF in Bitcoin',
    description: 'Every script pattern, every transaction type, every protocol layer that uses opcode 0x63 — a complete reference.',
    category: 'reference',
    hosting: 'internal',
    url: '/content/op-if-bitcoin/',
    sourcePath: '~/Claude/op-if-bitcoin/op-if-bitcoin.html',
    enabled: false,
    order: 80,
  },
  {
    id: 'secp256k1-origin',
    title: 'Who Originally Created secp256k1',
    description: 'Deep research on the origin of Bitcoin\'s elliptic curve.',
    category: 'protocol-research',
    hosting: 'internal',
    url: '/content/secp256k1-origin/',
    sourcePath: '~/Claude/deep-research-report.md',
    enabled: false,
    order: 90,
  },

  // ===== External MIM dev sites =====
  {
    id: 'btc-atlas',
    title: 'BTC Atlas',
    description: 'Interactive topic explorer — 70 topics across 5 sources, searchable and filterable.',
    category: 'tool',
    hosting: 'external',
    url: 'https://btc-atlas.magicinternetmath.com',
    sourcePath: null,
    enabled: false,
    order: 100,
  },
];

export const CATEGORIES = [
  { id: 'protocol-research', title: 'Protocol Research', subtitle: 'Curated dossiers on active Bitcoin development topics' },
  { id: 'reference',         title: 'References',         subtitle: 'Complete-reference deep dives' },
  { id: 'guide',             title: 'Guides',             subtitle: 'Long-form guides and study material' },
  { id: 'tool',              title: 'Tools',              subtitle: 'Interactive explorers and utilities' },
];
