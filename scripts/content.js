/**
 * Static fallback list of curated dev content for Philly BitDevs.
 *
 * Every item is hosted on this site under /content/<id>/ — single deploy
 * standard, no external links. The admin GUI lets you toggle `enabled` and
 * edit metadata; saved state lives in Firestore at bitdevsConfig/content
 * and overrides this fallback at runtime.
 *
 * Field reference:
 *   id            stable slug, used in URL path /content/<id>/
 *   title         display title
 *   description   one-paragraph blurb
 *   category      one of: 'protocol-research' | 'guide' | 'reference' | 'tool'
 *   sourcePath    (informational) where the source file lives on disk
 *   enabled       admin toggle
 *   order         display order
 */

const url = id => `/content/${id}/`;

export const CONTENT = [
  // ===== meeting slides =====
  { id: 'block-000001',     title: 'Block #000001 Slides',        description: 'Slides from the first Philly BitDevs (Nov 30, 2026): is P vs NP a threat to cryptography, dice and seed entropy after Coldcard, what AI actually hit in Bitcoin’s summer of attacks, and a lesson on finite fields and modular arithmetic.', category: 'guide', url: url('block-000001'), sourcePath: '~/Claude/bitdevs/preview/block-000001/', enabled: true,  order: 5 },

  // ===== bitcoindev archive =====
  { id: 'covenants',        title: 'Covenants',                   description: '14 proposals (CTV, CSFS, OP_CAT, MATT, APO, OP_VAULT, …), 7 use cases, the OP_RETURN war, and Consensus Cleanup. Mailing-list debates and BitcoinTalk threads.', category: 'protocol-research', url: url('covenants'),        sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/06-covenants-complete.html', enabled: true,  order: 10 },
  { id: 'post-quantum',     title: 'Post-Quantum Bitcoin',        description: 'BIP-360/P2QRH, QRAMP, algorithm agility, SPHINCS+/Falcon, hash-based sigs, the legacy-coin debate.',                                                            category: 'protocol-research', url: url('post-quantum'),     sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/07-post-quantum-complete.html', enabled: true,  order: 20 },
  { id: 'relay-fees',       title: 'Relay & Fees',                description: 'RBF, TRUC/V3, package relay, P2A, cluster mempool, CPFP, pinning, dust, free relay, replacement cycling. The full-RBF saga.',                                  category: 'protocol-research', url: url('relay-fees'),       sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/relay-fees.md',                 enabled: true,  order: 30 },
  { id: 'signatures-crypto',title: 'Signatures & Crypto',         description: 'Schnorr, Taproot, Tapscript, MuSig, FROST, CISA, adaptor sigs, DLEQ, silent payments, MAST, SegWit, Bech32, PSBTs, BIP324.',                                  category: 'protocol-research', url: url('signatures-crypto'),sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/signatures-crypto.md',          enabled: true,  order: 40 },
  { id: 'lightning-l2',     title: 'Lightning & L2',              description: 'HTLCs, PTLCs, channel jamming, splicing, dual funding, offers, onion messages, ecash, statechains, CSV, submarine swaps.',                                    category: 'protocol-research', url: url('lightning-l2'),     sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/lightning-l2.md',               enabled: true,  order: 50 },
  { id: 'governance',       title: 'Governance',                  description: 'BIP 3 activation, privatizing Core, BIP editors, the AI debate, objectionable content, censorship resistance.',                                                category: 'protocol-research', url: url('governance'),       sourcePath: '~/.openclaw/workspace/memory/bitcoindev-archive/governance.md',                 enabled: true,  order: 60 },

  // ===== standalone deep-dives =====
  { id: 'binohash',         title: 'Binohash',                    description: 'Curated research on the binohash construction.',                                                                                                                category: 'protocol-research', url: url('binohash'),         sourcePath: '~/Claude/binohash/binohash_summary.html',                                       enabled: true,  order: 70 },
  { id: 'op-if-bitcoin',    title: 'OP_IF in Bitcoin',            description: 'Every script pattern, every transaction type, every protocol layer that uses opcode 0x63 — a complete reference.',                                              category: 'reference',         url: url('op-if-bitcoin'),    sourcePath: '~/Claude/op-if-bitcoin/op-if-bitcoin.html',                                     enabled: true,  order: 80 },
  { id: 'secp256k1-origin', title: 'Who Originally Created secp256k1', description: 'Deep research on the origin of Bitcoin\'s elliptic curve.',                                                                                                  category: 'protocol-research', url: url('secp256k1-origin'), sourcePath: '~/Claude/deep-research-report.md',                                              enabled: true,  order: 90 },

  // ===== tools =====
  { id: 'btc-atlas',        title: 'BTC Atlas',                   description: 'Interactive topic explorer — 70 topics across 5 sources, searchable and filterable.',                                                                            category: 'tool',              url: url('btc-atlas'),        sourcePath: null,                                                                            enabled: true,  order: 100 },
  { id: 'bip110-chart',     title: 'BIP-110 Activation Watch',    description: 'Chart: miner signalling for BIP-110 vs. every past fork attempt — successful soft forks, failed big-block campaigns, and the live UASF trajectory toward the Sep 1 flag-day.', category: 'protocol-research', url: url('bip110-chart'),     sourcePath: '~/Claude/bitdevs/plot_forks4.py',                                               enabled: true,  order: 110 },
  { id: 'secp256k1-open-problems', title: 'secp256k1: Security Status & Open Problems', description: 'Master reference on Bitcoin\'s curve: what is proven, ruled out, and assumed; the complete open-problems inventory (six offensive routes, the defenses nobody can prove); the October 2026 AI-math wave; and how to judge the next \'ECC is broken\' claim.', category: 'reference', url: url('secp256k1-open-problems'), sourcePath: '~/Downloads/secp256k1-master-status-and-open-problems.md', enabled: true,  order: 120 },
  { id: 'shrincs', title: 'SHRINCS: Hash-Based Post-Quantum Signatures', description: 'A complete guide to SHRINCS, the hash-based post-quantum signature proposal: hash chains to SPHINCS+, how the stateful and stateless paths share one key, signature sizes (with a calculator), costs, state management, security, the tapscript 0xC2 soft-fork draft, and the open debates.', category: 'reference', url: url('shrincs'), sourcePath: '~/Claude/bitdevs/content/shrincs/index.html', enabled: true,  order: 130 },
  { id: 'p521', title: 'P-521: Research Brief', description: 'NIST P-521 from first principles: independently verified parameters, the 1997 lrand48 seed origin, implementation CVEs, quantum cost, the December 2026 NSA advisory, and a comparison with a 512-bit y² = x³ + 7 curve for Bitcoin.', category: 'reference', url: url('p521'), sourcePath: '~/Claude/bitdevs/content/p521/source.md', enabled: true,  order: 140 },
  { id: 'p521-explorer', title: 'P-521 Curve Explorer', description: 'Interactive plots of NIST P-521 (and the 512-bit y² = x³ + 7 comparison curve): the equation over the reals, reduced mod small primes, and the real curve, with exact coordinates of NIST\'s G through 200·G on hover.', category: 'tool', url: url('p521-explorer'), sourcePath: '~/Claude/research/p521/explorer/', enabled: true,  order: 150 },
  { id: 'curve-search', title: 'Curve Search: Keeping GLV, Chasing the Discriminant', description: "Eleven curves built and vetted at 256 and 512 bits: keeping secp256k1's 1-multiplication GLV map without a = 0 (j = 1728), escaping the small CM discriminant (GLS over F_p², and prime-field curves without GLV), why a prime field cannot give both, and an independent verification of rbitcoin's bk383/bk511 BIP.", category: 'reference', url: url('curve-search'), sourcePath: '~/Claude/bitdevs/content/curve-search/source.md', enabled: true,  order: 160 },
  { id: 'pollard-rho', title: "Pollard's Rho on secp256k1", description: "Step-by-step demonstration of Pollard's rho on y² = x³ + 7 over a small field: watch the walk close into a ρ, solve for the private key from one repeated point, then measure the cost on larger curves and extrapolate to secp256k1's 2¹²⁷ operations.", category: 'tool', url: url('pollard-rho'), sourcePath: '~/Claude/research/pollard-rho-demo/pollard-rho-secp256k1.html', enabled: true,  order: 170 },
];

export const CATEGORIES = [
  { id: 'protocol-research', title: 'Protocol Research', subtitle: 'Curated dossiers on active Bitcoin development topics' },
  { id: 'reference',         title: 'References',         subtitle: 'Complete-reference deep dives' },
  { id: 'guide',             title: 'Guides',             subtitle: 'Long-form guides and study material' },
  { id: 'tool',              title: 'Tools',              subtitle: 'Interactive explorers and utilities' },
];
