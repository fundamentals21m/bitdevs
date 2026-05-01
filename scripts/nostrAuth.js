/**
 * Nostr Authentication for the HUB
 * Vanilla JS implementation of NIP-07 auth with Firebase
 */

// Firebase imports are loaded from CDN in index.html
// We use the global firebase object initialized there

// bitdevs has no courses to cross-sync; STATIC_COURSES is intentionally empty.
const STATIC_COURSES = [];

// Bech32 encoding for npub
const BECH32_ALPHABET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
const BECH32_GENERATOR = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
const AUTH_EVENT_KIND = 22242;
const AUTH_STORAGE_KEY = 'philly-bitdevs-nostr-auth';

function polymod(values) {
  let chk = 1;
  for (const v of values) {
    const top = chk >> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) {
      if ((top >> i) & 1) {
        chk ^= BECH32_GENERATOR[i];
      }
    }
  }
  return chk;
}

function hrpExpand(hrp) {
  const result = [];
  for (const c of hrp) {
    result.push(c.charCodeAt(0) >> 5);
  }
  result.push(0);
  for (const c of hrp) {
    result.push(c.charCodeAt(0) & 31);
  }
  return result;
}

function createChecksum(hrp, data) {
  const values = [...hrpExpand(hrp), ...data, 0, 0, 0, 0, 0, 0];
  const mod = polymod(values) ^ 1;
  const checksum = [];
  for (let i = 0; i < 6; i++) {
    checksum.push((mod >> (5 * (5 - i))) & 31);
  }
  return checksum;
}

function convertBits(data, fromBits, toBits, pad) {
  let acc = 0;
  let bits = 0;
  const result = [];
  const maxv = (1 << toBits) - 1;

  for (const value of data) {
    if (value < 0 || value >> fromBits !== 0) {
      return null;
    }
    acc = (acc << fromBits) | value;
    bits += fromBits;
    while (bits >= toBits) {
      bits -= toBits;
      result.push((acc >> bits) & maxv);
    }
  }

  if (pad) {
    if (bits > 0) {
      result.push((acc << (toBits - bits)) & maxv);
    }
  } else if (bits >= fromBits || ((acc << (toBits - bits)) & maxv)) {
    return null;
  }

  return result;
}

function hexToBytes(hex) {
  if (hex.length % 2 !== 0) {
    throw new Error('Hex string must have even length');
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function bech32Encode(hrp, data) {
  const data5bit = convertBits(data, 8, 5, true);
  if (!data5bit) {
    throw new Error('Failed to convert data to 5-bit groups');
  }

  const checksum = createChecksum(hrp, data5bit);
  let result = hrp + '1';

  for (const d of data5bit) {
    result += BECH32_ALPHABET[d];
  }
  for (const c of checksum) {
    result += BECH32_ALPHABET[c];
  }

  return result;
}

function hexToNpub(hex) {
  if (hex.length !== 64) {
    throw new Error('Pubkey must be 32 bytes (64 hex characters)');
  }
  const bytes = hexToBytes(hex);
  return bech32Encode('npub', bytes);
}

function bech32Decode(str) {
  const pos = str.lastIndexOf('1');
  if (pos < 1) throw new Error('Invalid bech32 string');
  const hrp = str.slice(0, pos);
  const dataChars = str.slice(pos + 1);
  const data = [];
  for (const c of dataChars) {
    const idx = BECH32_ALPHABET.indexOf(c);
    if (idx === -1) throw new Error('Invalid bech32 character');
    data.push(idx);
  }
  // Verify checksum
  if (polymod([...hrpExpand(hrp), ...data]) !== 1) {
    throw new Error('Invalid bech32 checksum');
  }
  // Strip 6-char checksum
  const data5bit = data.slice(0, -6);
  const bytes = convertBits(data5bit, 5, 8, false);
  if (!bytes) throw new Error('Failed to convert bech32 data');
  return { hrp, bytes: new Uint8Array(bytes) };
}

function nsecToHex(nsec) {
  const { hrp, bytes } = bech32Decode(nsec.trim().toLowerCase());
  if (hrp !== 'nsec') throw new Error('Not an nsec key');
  if (bytes.length !== 32) throw new Error('Invalid nsec length');
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function shortenNpub(npub, chars = 8) {
  if (npub.length <= chars * 2 + 3) {
    return npub;
  }
  return `${npub.slice(0, chars)}...${npub.slice(-chars)}`;
}

// Check if NIP-07 extension is available
function hasNostrExtension() {
  return typeof window !== 'undefined' && window.nostr !== undefined;
}

// Wait for extension to be injected
function waitForNostrExtension(timeout = 3000) {
  return new Promise((resolve) => {
    if (hasNostrExtension()) {
      resolve(true);
      return;
    }

    const start = Date.now();
    const interval = setInterval(() => {
      if (hasNostrExtension()) {
        clearInterval(interval);
        resolve(true);
      } else if (Date.now() - start > timeout) {
        clearInterval(interval);
        resolve(false);
      }
    }, 100);
  });
}

// ===== NIP-46 Bunker Client (Remote Signer) =====

const NIP46_KIND = 24133;
const BUNKER_STORAGE_KEY = 'magic-internet-math-nip46-client-key';
let _nobleCache = null;

async function loadNoble() {
  if (_nobleCache) return _nobleCache;
  const [curves, hashes, utils] = await Promise.all([
    import('./noble-secp256k1.js'),
    import('./noble-sha256.js'),
    import('./noble-utils.js'),
  ]);
  _nobleCache = {
    secp256k1: curves.secp256k1,
    schnorr: curves.schnorr,
    sha256: hashes.sha256,
    randomBytes: utils.randomBytes,
    bytesToHex: utils.bytesToHex,
  };
  return _nobleCache;
}

function parseBunkerUrl(url) {
  try {
    if (!url.startsWith('bunker://')) return null;
    const parsed = new URL(url.replace('bunker://', 'https://'));
    const pubkey = parsed.hostname;
    const relay = parsed.searchParams.get('relay');
    const secret = parsed.searchParams.get('secret') || undefined;
    if (!pubkey || pubkey.length !== 64 || !relay) return null;
    return { pubkey, relay, secret };
  } catch {
    return null;
  }
}

class BunkerClient {
  constructor(params, noble) {
    this.bunkerPubkey = params.pubkey;
    this.relayUrl = params.relay;
    this.secret = params.secret;
    this.noble = noble;
    this.ws = null;
    this.pending = new Map();
    this.connected = false;
    this.userPubkey = null;
    this.subId = null;

    // Get or create session keypair
    let sk;
    try {
      const stored = sessionStorage.getItem(BUNKER_STORAGE_KEY);
      if (stored) {
        sk = noble.secp256k1.utils.hexToBytes ? hexToBytes(stored) : hexToBytes(stored);
      }
    } catch {}
    if (!sk) {
      sk = noble.randomBytes(32);
      try { sessionStorage.setItem(BUNKER_STORAGE_KEY, Array.from(sk).map(b => b.toString(16).padStart(2, '0')).join('')); } catch {}
    }
    this.clientSecretKey = sk;
    const pubBytes = noble.secp256k1.getPublicKey(sk, true);
    this.clientPublicKey = Array.from(pubBytes.slice(1)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async connect() {
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) return;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Connection timeout')), 10000);
      try { this.ws = new WebSocket(this.relayUrl); } catch (e) { clearTimeout(timeout); reject(e); return; }
      this.ws.onopen = () => { clearTimeout(timeout); this.connected = true; this._subscribe(); resolve(); };
      this.ws.onerror = () => { clearTimeout(timeout); reject(new Error('WebSocket failed')); };
      this.ws.onclose = () => { this.connected = false; this.subId = null; };
      this.ws.onmessage = (e) => this._handleMessage(e.data);
    });
  }

  _subscribe() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.subId = Math.random().toString(36).substring(2, 15);
    this.ws.send(JSON.stringify(['REQ', this.subId, { kinds: [NIP46_KIND], '#p': [this.clientPublicKey], since: Math.floor(Date.now() / 1000) - 60 }]));
  }

  async _handleMessage(data) {
    try {
      const msg = JSON.parse(data);
      if (msg[0] === 'EVENT' && msg[2]?.kind === NIP46_KIND) {
        const decrypted = await this._nip04Decrypt(msg[2].pubkey, msg[2].content);
        const response = JSON.parse(decrypted);
        const p = this.pending.get(response.id);
        if (p) {
          clearTimeout(p.timeout);
          this.pending.delete(response.id);
          response.error ? p.reject(new Error(response.error)) : p.resolve(response.result);
        }
      }
    } catch {}
  }

  async _sendRequest(method, params) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) await this.connect();
    const id = Math.random().toString(36).substring(2, 15);
    const encrypted = await this._nip04Encrypt(this.bunkerPubkey, JSON.stringify({ id, method, params }));
    const event = this._signEvent({ kind: NIP46_KIND, created_at: Math.floor(Date.now() / 1000), tags: [['p', this.bunkerPubkey]], content: encrypted, pubkey: this.clientPublicKey });
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { this.pending.delete(id); reject(new Error('Request timeout: ' + method)); }, 30000);
      this.pending.set(id, { resolve, reject, timeout });
      this.ws.send(JSON.stringify(['EVENT', event]));
    });
  }

  _signEvent(event) {
    const serialized = JSON.stringify([0, event.pubkey, event.created_at, event.kind, event.tags, event.content]);
    const hash = this.noble.sha256(new TextEncoder().encode(serialized));
    const id = Array.from(hash).map(b => b.toString(16).padStart(2, '0')).join('');
    const sig = this.noble.secp256k1.sign(id, this.clientSecretKey);
    return { ...event, id, sig: sig.toCompactHex() };
  }

  async _nip04Encrypt(recipientPubkey, plaintext) {
    const sharedPoint = this.noble.secp256k1.getSharedSecret(this.clientSecretKey, '02' + recipientPubkey);
    const sharedSecret = sharedPoint.slice(1, 33);
    const iv = crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey('raw', sharedSecret, { name: 'AES-CBC' }, false, ['encrypt']);
    const ct = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, new TextEncoder().encode(plaintext));
    return btoa(String.fromCharCode(...new Uint8Array(ct))) + '?iv=' + btoa(String.fromCharCode(...iv));
  }

  async _nip04Decrypt(senderPubkey, ciphertext) {
    const [ctB64, ivPart] = ciphertext.split('?iv=');
    const ctBytes = Uint8Array.from(atob(ctB64), c => c.charCodeAt(0));
    const iv = Uint8Array.from(atob(ivPart), c => c.charCodeAt(0));
    const sharedPoint = this.noble.secp256k1.getSharedSecret(this.clientSecretKey, '02' + senderPubkey);
    const sharedSecret = sharedPoint.slice(1, 33);
    const key = await crypto.subtle.importKey('raw', sharedSecret, { name: 'AES-CBC' }, false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-CBC', iv }, key, ctBytes);
    return new TextDecoder().decode(pt);
  }

  async getPublicKey() {
    if (this.userPubkey) return this.userPubkey;
    const params = this.secret ? [this.clientPublicKey, this.secret] : [this.clientPublicKey];
    try { await this._sendRequest('connect', params); } catch {}
    const pubkey = await this._sendRequest('get_public_key', []);
    this.userPubkey = pubkey;
    return pubkey;
  }

  async signEvent(event) {
    const signedJson = await this._sendRequest('sign_event', [JSON.stringify(event)]);
    return JSON.parse(signedJson);
  }

  disconnect() {
    if (this.ws) {
      if (this.subId) try { this.ws.send(JSON.stringify(['CLOSE', this.subId])); } catch {}
      try { this.ws.close(); } catch {}
      this.ws = null;
    }
    this.connected = false;
    this.userPubkey = null;
    for (const [, p] of this.pending) { clearTimeout(p.timeout); p.reject(new Error('Disconnected')); }
    this.pending.clear();
  }
}

let activeBunkerClient = null;

// ===== Auth State =====

// Auth state
let authState = {
  isAuthenticated: false,
  isConnecting: false,
  npub: null,
  uid: null,
  email: null,
  displayName: null,
  isPremium: false,
  isAdmin: false,
  subscriptionPlan: null,
  hasExtension: false,
  extensionChecked: false
};

// Expose auth state globally for other renderers (guidesRenderer, membersRenderer)
function updateGlobalAuthState() {
  if (authState.isAuthenticated && (authState.npub || authState.email)) {
    window.nostrAuthState = {
      npub: authState.npub,
      uid: authState.uid || authState.npub,
      email: authState.email || null,
      displayName: authState.displayName,
      isPremium: authState.isPremium,
      isAdmin: authState.isAdmin,
      subscriptionPlan: authState.subscriptionPlan,
    };
  } else if (!window.nostrAuthState) {
    // Don't overwrite if emailAuth.js already set it
    window.nostrAuthState = null;
  }
  window.dispatchEvent(new CustomEvent('nostr-auth-changed'));
}

// Storage key for gamification state (same as React courses)
const GAMIFICATION_STORAGE_KEY = 'magic-internet-math-progress';

// XP values for scoring
// Source of truth: firebase/functions/src/shared/gamification.ts — keep in sync
const XP_CONFIG = {
  SECTION_VISIT: 10,
  SECTION_COMPLETE: 25,
  VISUALIZATION_USE: 5,
  PART_COMPLETE_BONUS: 50,
};

/**
 * Extract scores from localStorage for syncing to Firebase
 * Dynamically discovers all course IDs from section data — no hardcoded list
 */
function extractScoresFromStorage() {
  try {
    const stored = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!stored) {
      console.log('[NostrAuth] No gamification data in localStorage');
      return null;
    }

    const state = JSON.parse(stored);
    if (!state?.user || !state?.sections) {
      console.log('[NostrAuth] Missing user or sections in stored data');
      return null;
    }

    // Get the authoritative totalXP (includes all bonuses)
    const totalXP = state.user.totalXP || 0;
    console.log('[NostrAuth] Found totalXP in localStorage:', totalXP);

    // Dynamically discover all course IDs from section keys (format: "courseId:sectionNum")
    const scores = {};

    for (const [sectionId, sectionData] of Object.entries(state.sections)) {
      const colonIdx = sectionId.indexOf(':');
      if (colonIdx === -1) continue;
      const coursePrefix = sectionId.slice(0, colonIdx);
      if (!coursePrefix) continue;

      if (!(coursePrefix in scores)) {
        scores[coursePrefix] = 0;
      }

      // Add XP from quiz attempts
      if (sectionData.quizAttempts) {
        for (const attempt of sectionData.quizAttempts) {
          if (attempt.xpEarned) {
            scores[coursePrefix] += attempt.xpEarned;
          }
        }
      }

      // Add XP for section visits
      if (sectionData.visitedAt) {
        scores[coursePrefix] += XP_CONFIG.SECTION_VISIT;
      }

      // Add XP for section completion
      if (sectionData.completedAt) {
        scores[coursePrefix] += XP_CONFIG.SECTION_COMPLETE;
      }

      // Add XP for visualizations
      if (sectionData.visualizationsInteracted) {
        scores[coursePrefix] += sectionData.visualizationsInteracted.length * XP_CONFIG.VISUALIZATION_USE;
      }
    }

    // Add part completion bonuses (format: "courseId:partN")
    if (state.user.partsCompleted) {
      for (const partId of state.user.partsCompleted) {
        const colonIdx = partId.indexOf(':');
        if (colonIdx === -1) continue;
        const coursePrefix = partId.slice(0, colonIdx);
        if (!coursePrefix) continue;
        if (!(coursePrefix in scores)) {
          scores[coursePrefix] = 0;
        }
        scores[coursePrefix] += XP_CONFIG.PART_COMPLETE_BONUS;
      }
    }

    const courseIds = Object.keys(scores);
    console.log('[NostrAuth] Discovered course IDs:', courseIds);

    return {
      scores: courseIds.map(id => ({ courseId: id, xp: scores[id] })),
      totalXP,
    };
  } catch (error) {
    console.error('[NostrAuth] Error extracting scores:', error);
    return null;
  }
}

/**
 * Sync scores to Firebase
 */
async function syncScoresToFirebase() {
  if (!authState.isAuthenticated) {
    console.log('[NostrAuth] Not authenticated, skipping sync');
    return;
  }

  const extracted = extractScoresFromStorage();
  if (!extracted) {
    console.log('[NostrAuth] No scores to sync');
    // Still update displayName if available (without touching scores)
    if (authState.displayName) {
      try {
        const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js');
        const functions = getFunctions(window.firebaseApp);
        const updateDisplayName = httpsCallable(functions, 'updateDisplayName');
        await updateDisplayName({ displayName: authState.displayName });
        console.log('[NostrAuth] Display name updated:', authState.displayName);
      } catch (err) {
        console.error('[NostrAuth] Failed to update display name:', err);
      }
    }
    return;
  }

  try {
    const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js');
    const functions = getFunctions(window.firebaseApp);
    const syncScores = httpsCallable(functions, 'syncScores');

    const payload = {
      scores: extracted.scores,
      totalXP: extracted.totalXP,
      displayName: authState.displayName,
    };

    console.log('[NostrAuth] Syncing to Firebase, totalXP:', extracted.totalXP);
    const result = await syncScores(payload);
    console.log('[NostrAuth] Sync successful:', result.data);
  } catch (error) {
    console.error('[NostrAuth] Sync failed:', error);
  }
}

/**
 * Refresh the cross-subdomain auth cookie and then sync all courses.
 * Calls refreshAuthToken to mint a fresh custom token (the original
 * custom token from login expires after 1 hour).
 */
async function refreshCookieAndSync() {
  try {
    const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js');
    const functions = getFunctions(window.firebaseApp);
    const refreshAuthToken = httpsCallable(functions, 'refreshAuthToken');
    const result = await refreshAuthToken();

    const token = result.data.token;
    document.cookie = `mim_auth_token=${encodeURIComponent(token)}; domain=.magicinternetmath.com; path=/; max-age=3600; secure; samesite=lax`;
    console.log('[NostrAuth] Auth cookie refreshed');

    syncAllCourses(token);
  } catch (err) {
    console.debug('[NostrAuth] Failed to refresh auth cookie:', err);
  }
}

/**
 * Sync all courses by loading them in hidden iframes.
 * Each course auto-authenticates via the mim_auth_token cookie
 * and its syncManager sends XP to Firebase.
 *
 * The auth token is passed so the cookie can be re-set before each batch
 * (course pages clear the cookie after reading it).
 */
async function syncAllCourses(authToken) {
  if (!authState.isAuthenticated || !authToken) return;

  // Get course URLs from static data (available immediately)
  const courseUrls = STATIC_COURSES
    .map(c => c.url)
    .filter(url => url && url.includes('magicinternetmath.com'));

  if (courseUrls.length === 0) {
    console.log('[NostrAuth] No magicinternetmath.com courses to sync');
    return;
  }

  console.log(`[NostrAuth] Syncing ${courseUrls.length} courses via iframes...`);

  // Create hidden container for iframes
  const syncContainer = document.createElement('div');
  syncContainer.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;overflow:hidden;pointer-events:none;';
  syncContainer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(syncContainer);

  const encodedToken = encodeURIComponent(authToken);

  // Process in batches of 5
  const batchSize = 5;
  const iframeLoadTimeout = 20000; // 20s per batch

  for (let i = 0; i < courseUrls.length; i += batchSize) {
    // Re-set the cookie before each batch (course pages clear it after reading)
    document.cookie = `mim_auth_token=${encodedToken}; domain=.magicinternetmath.com; path=/; max-age=3600; secure; samesite=lax`;

    const batch = courseUrls.slice(i, i + batchSize);
    const iframes = [];

    for (const url of batch) {
      const iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.style.cssText = 'width:1px;height:1px;border:none;';
      // No sandbox — Firebase Auth needs full access to IndexedDB, cookies, and network
      syncContainer.appendChild(iframe);
      iframes.push(iframe);
    }

    // Wait for iframes to load or timeout
    await Promise.race([
      Promise.all(iframes.map(iframe => new Promise(resolve => {
        iframe.onload = resolve;
        iframe.onerror = resolve;
      }))),
      new Promise(resolve => setTimeout(resolve, iframeLoadTimeout)),
    ]);

    // Give React apps time to mount, authenticate, and sync
    // Flow: HTML load → JS bundle → React mount → useEffect → signInWithCustomToken → onAuthStateChanged → syncNow
    await new Promise(resolve => setTimeout(resolve, 30000));

    // Clean up batch
    for (const iframe of iframes) {
      iframe.remove();
    }

    console.log(`[NostrAuth] Synced batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(courseUrls.length / batchSize)}`);
  }

  syncContainer.remove();
  console.log('[NostrAuth] All courses synced');

  // Refresh the hub leaderboard if it exists
  if (typeof window.loadLeaderboard === 'function') {
    setTimeout(() => window.loadLeaderboard(), 2000);
  }
}

// Update UI based on auth state
function updateAuthUI() {
  const container = document.getElementById('nostr-auth-container');
  if (!container) return;

  if (authState.isConnecting) {
    container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.75rem; background: rgba(0, 245, 255, 0.1); border: 1px solid rgba(0, 245, 255, 0.3); border-radius: 6px;">
        <div style="width: 14px; height: 14px; border: 2px solid #00f5ff; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <span style="color: #00f5ff; font-size: 0.8rem;">Connecting...</span>
      </div>
      <style>
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
    `;
    return;
  }

  if (authState.isAuthenticated) {
    const displayText = authState.displayName || shortenNpub(authState.npub, 6);
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display: flex; align-items: center; gap: 0.5rem;';

    const bolt = document.createElement('span');
    bolt.style.cssText = 'color: #00ff9f; font-size: 0.9rem;';
    bolt.textContent = '⚡';

    const nameSpan = document.createElement('span');
    nameSpan.style.cssText = 'color: #e8e8ff; font-size: 0.85rem; font-weight: 500;';
    nameSpan.textContent = displayText;

    const btn = document.createElement('button');
    btn.style.cssText = 'font-size: 0.7rem; color: #8888aa; background: none; border: 1px solid rgba(0, 245, 255, 0.2); padding: 0.2rem 0.5rem; border-radius: 4px; cursor: pointer; margin-left: 0.25rem;';
    btn.textContent = '✕';
    btn.onclick = () => window.nostrAuthDisconnect();
    btn.onmouseover = () => { btn.style.borderColor = 'rgba(0, 245, 255, 0.5)'; };
    btn.onmouseout = () => { btn.style.borderColor = 'rgba(0, 245, 255, 0.2)'; };

    wrapper.appendChild(bolt);
    wrapper.appendChild(nameSpan);
    wrapper.appendChild(btn);
    container.innerHTML = '';
    container.appendChild(wrapper);
    return;
  }

  if (!authState.extensionChecked) {
    container.innerHTML = `
      <span style="color: #8888aa; font-size: 0.8rem;">...</span>
    `;
    return;
  }

  // Show connect options (extension button + bunker link, or just bunker if no extension)
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 0.4rem;';

  // Check if we're showing the bunker input form
  if (container.dataset.showBunker === 'true') {
    _renderBunkerInput(wrapper);
    container.innerHTML = '';
    container.appendChild(wrapper);
    return;
  }

  // Check if we're showing the nsec input form
  if (container.dataset.showNsec === 'true') {
    _renderNsecInput(wrapper);
    container.innerHTML = '';
    container.appendChild(wrapper);
    return;
  }

  if (authState.hasExtension) {
    // Extension available — show connect button
    const connectBtn = document.createElement('button');
    connectBtn.style.cssText = 'display: flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.75rem; background: linear-gradient(135deg, rgba(0, 245, 255, 0.15), rgba(191, 0, 255, 0.1)); border: 1px solid rgba(0, 245, 255, 0.3); border-radius: 6px; color: #00f5ff; font-weight: 500; cursor: pointer; font-size: 0.8rem; transition: all 0.2s;';
    const connectBolt = document.createElement('span');
    connectBolt.textContent = '⚡';
    const connectLabel = document.createElement('span');
    connectLabel.textContent = 'Connect';
    connectBtn.appendChild(connectBolt);
    connectBtn.appendChild(connectLabel);
    connectBtn.onclick = () => window.nostrAuthConnect();
    connectBtn.onmouseover = () => { connectBtn.style.borderColor = 'rgba(0, 245, 255, 0.6)'; connectBtn.style.boxShadow = '0 0 15px rgba(0, 245, 255, 0.2)'; };
    connectBtn.onmouseout = () => { connectBtn.style.borderColor = 'rgba(0, 245, 255, 0.3)'; connectBtn.style.boxShadow = 'none'; };
    wrapper.appendChild(connectBtn);
  }

  // Sign in with nsec button
  const nsecBtn = document.createElement('button');
  nsecBtn.style.cssText = 'display: flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.75rem; background: linear-gradient(135deg, rgba(255, 170, 0, 0.15), rgba(255, 136, 0, 0.1)); border: 1px solid rgba(255, 170, 0, 0.3); border-radius: 6px; color: #ffaa00; font-weight: 500; cursor: pointer; font-size: 0.8rem; transition: all 0.2s;';
  nsecBtn.innerHTML = '<span>&#128273;</span><span>Sign in with nsec</span>';
  nsecBtn.onmouseover = () => { nsecBtn.style.borderColor = 'rgba(255, 170, 0, 0.6)'; nsecBtn.style.boxShadow = '0 0 15px rgba(255, 170, 0, 0.2)'; };
  nsecBtn.onmouseout = () => { nsecBtn.style.borderColor = 'rgba(255, 170, 0, 0.3)'; nsecBtn.style.boxShadow = 'none'; };
  nsecBtn.onclick = () => {
    container.dataset.showNsec = 'true';
    updateAuthUI();
  };
  wrapper.appendChild(nsecBtn);

  // Sign in with Amber button
  const amberBtn = document.createElement('button');
  amberBtn.style.cssText = 'display: flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.75rem; background: linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(99, 102, 241, 0.1)); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 6px; color: #c084fc; font-weight: 500; cursor: pointer; font-size: 0.8rem; transition: all 0.2s;';
  amberBtn.innerHTML = '<span>&#128272;</span><span>Sign in with Amber</span>';
  amberBtn.onmouseover = () => { amberBtn.style.borderColor = 'rgba(168, 85, 247, 0.6)'; amberBtn.style.boxShadow = '0 0 15px rgba(168, 85, 247, 0.2)'; };
  amberBtn.onmouseout = () => { amberBtn.style.borderColor = 'rgba(168, 85, 247, 0.3)'; amberBtn.style.boxShadow = 'none'; };
  amberBtn.onclick = () => {
    container.dataset.showBunker = 'true';
    updateAuthUI();
  };
  wrapper.appendChild(amberBtn);

  // Bunker sign-in link
  const bunkerLink = document.createElement('button');
  bunkerLink.style.cssText = 'font-size: 0.7rem; color: #8888aa; background: none; border: none; cursor: pointer; padding: 0; transition: color 0.2s;';
  bunkerLink.textContent = 'Bunker Sign-in (NIP-46)';
  bunkerLink.onmouseover = () => { bunkerLink.style.color = '#00f5ff'; };
  bunkerLink.onmouseout = () => { bunkerLink.style.color = '#8888aa'; };
  bunkerLink.onclick = () => {
    container.dataset.showBunker = 'true';
    updateAuthUI();
  };
  wrapper.appendChild(bunkerLink);

  // New to Nostr link
  const newNostrLink = document.createElement('a');
  newNostrLink.href = 'https://nostrtool.com';
  newNostrLink.target = '_blank';
  newNostrLink.rel = 'noopener noreferrer';
  newNostrLink.style.cssText = 'font-size: 0.7rem; color: #8888aa; text-decoration: none; transition: color 0.2s;';
  newNostrLink.textContent = 'New to Nostr? Create a key';
  newNostrLink.onmouseover = () => { newNostrLink.style.color = '#ffaa00'; };
  newNostrLink.onmouseout = () => { newNostrLink.style.color = '#8888aa'; };
  wrapper.appendChild(newNostrLink);

  container.innerHTML = '';
  container.appendChild(wrapper);
}

// Render the bunker URL input form
function _renderBunkerInput(wrapper) {
  const container = document.getElementById('nostr-auth-container');

  const formDiv = document.createElement('div');
  formDiv.style.cssText = 'display: flex; flex-direction: column; gap: 0.4rem; width: 100%; max-width: 350px;';

  const label = document.createElement('label');
  label.style.cssText = 'font-size: 0.7rem; color: #8888aa; font-weight: 500;';
  label.textContent = 'Bunker Connection URL';
  formDiv.appendChild(label);

  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'bunker://pubkey?relay=wss://...';
  input.style.cssText = 'width: 100%; padding: 0.4rem 0.6rem; border-radius: 6px; background: rgba(20, 20, 40, 0.8); border: 1px solid rgba(0, 245, 255, 0.2); color: #e8e8ff; font-size: 0.8rem; outline: none; box-sizing: border-box;';
  input.onfocus = () => { input.style.borderColor = 'rgba(0, 245, 255, 0.5)'; };
  input.onblur = () => { input.style.borderColor = 'rgba(0, 245, 255, 0.2)'; };
  formDiv.appendChild(input);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display: flex; gap: 0.4rem;';

  const connectBtn = document.createElement('button');
  connectBtn.style.cssText = 'flex: 1; padding: 0.4rem 0.6rem; border-radius: 6px; background: linear-gradient(135deg, rgba(0, 245, 255, 0.15), rgba(191, 0, 255, 0.1)); border: 1px solid rgba(0, 245, 255, 0.3); color: #00f5ff; font-weight: 500; cursor: pointer; font-size: 0.8rem;';
  connectBtn.textContent = 'Connect';
  connectBtn.onclick = () => {
    const url = input.value.trim();
    if (url) window.nostrAuthConnectBunker(url);
  };
  btnRow.appendChild(connectBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.style.cssText = 'padding: 0.4rem 0.6rem; border-radius: 6px; background: rgba(40, 40, 60, 0.8); border: 1px solid rgba(136, 136, 170, 0.3); color: #8888aa; cursor: pointer; font-size: 0.8rem;';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.onclick = () => {
    container.dataset.showBunker = 'false';
    updateAuthUI();
  };
  btnRow.appendChild(cancelBtn);

  formDiv.appendChild(btnRow);

  const hint = document.createElement('p');
  hint.style.cssText = 'font-size: 0.65rem; color: #666688; margin: 0;';
  hint.innerHTML = 'Get a bunker URL from <a href="https://nsec.app" target="_blank" rel="noopener noreferrer" style="color: #00f5ff;">nsec.app</a> or Amber (Android)';
  formDiv.appendChild(hint);

  wrapper.appendChild(formDiv);
}

// Render the nsec input form
function _renderNsecInput(wrapper) {
  const container = document.getElementById('nostr-auth-container');

  const formDiv = document.createElement('div');
  formDiv.style.cssText = 'display: flex; flex-direction: column; gap: 0.4rem; width: 100%; max-width: 350px;';

  const label = document.createElement('label');
  label.style.cssText = 'font-size: 0.7rem; color: #8888aa; font-weight: 500;';
  label.textContent = 'Your nsec (private key)';
  formDiv.appendChild(label);

  const input = document.createElement('input');
  input.type = 'password';
  input.placeholder = 'nsec1...';
  input.style.cssText = 'width: 100%; padding: 0.4rem 0.6rem; border-radius: 6px; background: rgba(20, 20, 40, 0.8); border: 1px solid rgba(255, 170, 0, 0.2); color: #e8e8ff; font-size: 0.8rem; outline: none; box-sizing: border-box;';
  input.onfocus = () => { input.style.borderColor = 'rgba(255, 170, 0, 0.5)'; };
  input.onblur = () => { input.style.borderColor = 'rgba(255, 170, 0, 0.2)'; };
  formDiv.appendChild(input);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display: flex; gap: 0.4rem;';

  const signInBtn = document.createElement('button');
  signInBtn.style.cssText = 'flex: 1; padding: 0.4rem 0.6rem; border-radius: 6px; background: linear-gradient(135deg, rgba(255, 170, 0, 0.15), rgba(255, 136, 0, 0.1)); border: 1px solid rgba(255, 170, 0, 0.3); color: #ffaa00; font-weight: 500; cursor: pointer; font-size: 0.8rem;';
  signInBtn.textContent = 'Sign In';
  signInBtn.onclick = () => {
    const nsec = input.value.trim();
    if (nsec) window.nostrAuthConnectNsec(nsec);
  };
  btnRow.appendChild(signInBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.style.cssText = 'padding: 0.4rem 0.6rem; border-radius: 6px; background: rgba(40, 40, 60, 0.8); border: 1px solid rgba(136, 136, 170, 0.3); color: #8888aa; cursor: pointer; font-size: 0.8rem;';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.onclick = () => {
    container.dataset.showNsec = 'false';
    updateAuthUI();
  };
  btnRow.appendChild(cancelBtn);

  formDiv.appendChild(btnRow);

  const hint = document.createElement('p');
  hint.style.cssText = 'font-size: 0.65rem; color: #666688; margin: 0;';
  hint.innerHTML = 'Your key is used locally to sign in and is never sent to our server. <a href="https://nostrtool.com" target="_blank" rel="noopener noreferrer" style="color: #ffaa00;">Create a key</a>';
  formDiv.appendChild(hint);

  wrapper.appendChild(formDiv);
}

// Connect with Nostr
async function connect() {
  if (!window.firebaseApp) {
    console.error('Firebase not initialized');
    return;
  }

  if (!hasNostrExtension()) {
    alert('No Nostr extension found. Please install Alby, nos2x, or another NIP-07 extension.');
    return;
  }

  authState.isConnecting = true;
  updateAuthUI();

  try {
    const nostr = window.nostr;
    const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js');
    const { getAuth, signInWithCustomToken } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');

    const functions = getFunctions(window.firebaseApp);
    const auth = getAuth(window.firebaseApp);

    // Step 1: Get public key from extension
    const pubkeyHex = await nostr.getPublicKey();
    if (!/^[0-9a-f]{64}$/i.test(pubkeyHex)) {
      throw new Error('Nostr extension returned invalid public key');
    }
    const userNpub = hexToNpub(pubkeyHex);

    // Step 2: Request challenge from server
    const createChallenge = httpsCallable(functions, 'createChallenge');
    const challengeResult = await createChallenge({ pubkeyHex });
    const { challenge } = challengeResult.data;

    // Step 3: Sign the challenge
    const unsignedEvent = {
      kind: AUTH_EVENT_KIND,
      created_at: Math.floor(Date.now() / 1000),
      tags: [['challenge', challenge]],
      content: challenge,
    };

    const signedEvent = await nostr.signEvent(unsignedEvent);

    // Step 4: Verify signature and get Firebase token
    const verifyNostrAndCreateToken = httpsCallable(functions, 'verifyNostrAndCreateToken');
    const verifyResult = await verifyNostrAndCreateToken({
      signedEvent,
      challenge,
    });

    // Step 5: Sign in to Firebase
    const userCredential = await signInWithCustomToken(auth, verifyResult.data.token);

    // Share auth token across subdomains so course pages can auto-authenticate and sync scores
    try {
      document.cookie = `mim_auth_token=${encodeURIComponent(verifyResult.data.token)}; domain=.magicinternetmath.com; path=/; max-age=3600; secure; samesite=lax`;
    } catch (err) {
      console.debug('Failed to set cross-subdomain auth cookie:', err);
    }

    // Read custom claims (isPremium, isAdmin) from the ID token
    const idTokenResult = await userCredential.user.getIdTokenResult();
    const claims = idTokenResult.claims || {};

    // Update state
    authState.isAuthenticated = true;
    authState.npub = userNpub;
    authState.isPremium = claims.isPremium === true;
    authState.isAdmin = claims.isAdmin === true;
    authState.subscriptionPlan = claims.subscriptionPlan || null;

    // Store auth state
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ npub: userNpub }));
    } catch (err) {
      console.warn('Failed to store auth state:', err);
    }

    // Update global auth state for other renderers
    updateGlobalAuthState();

    // Fetch profile from relays, then sync scores (display name must be fetched first)
    await fetchNostrProfile(pubkeyHex);

    // Sync scores to Firebase (now displayName is populated)
    syncScoresToFirebase();

    // Sync all course subdomains in background (loads each in hidden iframe
    // so their syncManager picks up the auth cookie and sends XP to Firebase)
    syncAllCourses(verifyResult.data.token);

  } catch (err) {
    console.error('Nostr connect error:', err);
    alert('Failed to connect: ' + (err.message || 'Unknown error'));
  } finally {
    authState.isConnecting = false;
    updateAuthUI();
  }
}

// Connect with NIP-46 bunker (remote signer)
async function connectWithBunker(bunkerUrl) {
  if (!window.firebaseApp) {
    console.error('Firebase not initialized');
    return;
  }

  const params = parseBunkerUrl(bunkerUrl);
  if (!params) {
    alert('Invalid bunker URL. Expected format: bunker://pubkey?relay=wss://relay.example.com');
    return;
  }

  authState.isConnecting = true;
  updateAuthUI();

  try {
    // Load @noble/curves dynamically
    const noble = await loadNoble();

    // Create bunker client
    const client = new BunkerClient(params, noble);
    activeBunkerClient = client;

    const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js');
    const { getAuth, signInWithCustomToken } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');

    const functions = getFunctions(window.firebaseApp);
    const auth = getAuth(window.firebaseApp);

    // Step 1: Connect to bunker relay and get public key
    await client.connect();
    const pubkeyHex = await client.getPublicKey();
    if (!/^[0-9a-f]{64}$/i.test(pubkeyHex)) {
      throw new Error('Bunker returned invalid public key');
    }
    const userNpub = hexToNpub(pubkeyHex);

    // Step 2: Request challenge from server
    const createChallenge = httpsCallable(functions, 'createChallenge');
    const challengeResult = await createChallenge({ pubkeyHex });
    const { challenge } = challengeResult.data;

    // Step 3: Sign the challenge via bunker
    const unsignedEvent = {
      kind: AUTH_EVENT_KIND,
      created_at: Math.floor(Date.now() / 1000),
      tags: [['challenge', challenge]],
      content: challenge,
    };

    const signedEvent = await client.signEvent(unsignedEvent);

    // Step 4: Verify signature and get Firebase token
    const verifyNostrAndCreateToken = httpsCallable(functions, 'verifyNostrAndCreateToken');
    const verifyResult = await verifyNostrAndCreateToken({
      signedEvent,
      challenge,
    });

    // Step 5: Sign in to Firebase
    const userCredential = await signInWithCustomToken(auth, verifyResult.data.token);

    // Share auth token across subdomains
    try {
      document.cookie = `mim_auth_token=${encodeURIComponent(verifyResult.data.token)}; domain=.magicinternetmath.com; path=/; max-age=3600; secure; samesite=lax`;
    } catch (err) {
      console.debug('Failed to set cross-subdomain auth cookie:', err);
    }

    // Read custom claims
    const idTokenResult = await userCredential.user.getIdTokenResult();
    const claims = idTokenResult.claims || {};

    // Update state
    authState.isAuthenticated = true;
    authState.npub = userNpub;
    authState.isPremium = claims.isPremium === true;
    authState.isAdmin = claims.isAdmin === true;
    authState.subscriptionPlan = claims.subscriptionPlan || null;

    // Store auth state
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ npub: userNpub }));
    } catch (err) {
      console.warn('Failed to store auth state:', err);
    }

    // Clear bunker input UI state
    const container = document.getElementById('nostr-auth-container');
    if (container) container.dataset.showBunker = 'false';

    updateGlobalAuthState();

    // Fetch profile from relays, then sync scores
    await fetchNostrProfile(pubkeyHex);
    syncScoresToFirebase();
    syncAllCourses(verifyResult.data.token);

  } catch (err) {
    console.error('Bunker connect error:', err);
    if (activeBunkerClient) {
      activeBunkerClient.disconnect();
      activeBunkerClient = null;
    }
    alert('Failed to connect via bunker: ' + (err.message || 'Unknown error'));
  } finally {
    authState.isConnecting = false;
    updateAuthUI();
  }
}

// Connect with nsec (private key) — signs challenge locally, never sends nsec to server
async function connectWithNsec(nsec) {
  if (!window.firebaseApp) {
    console.error('Firebase not initialized');
    return;
  }

  let secretKeyHex;
  try {
    secretKeyHex = nsecToHex(nsec);
  } catch (e) {
    alert('Invalid nsec key. Please check and try again.');
    return;
  }

  authState.isConnecting = true;
  updateAuthUI();

  try {
    const noble = await loadNoble();

    // Derive public key from secret key
    const pubBytes = noble.secp256k1.getPublicKey(secretKeyHex, true);
    const pubkeyHex = Array.from(pubBytes.slice(1)).map(b => b.toString(16).padStart(2, '0')).join('');
    const userNpub = hexToNpub(pubkeyHex);

    const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js');
    const { getAuth, signInWithCustomToken } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');

    const functions = getFunctions(window.firebaseApp);
    const firebaseAuth = getAuth(window.firebaseApp);

    // Step 1: Request challenge from server
    const createChallenge = httpsCallable(functions, 'createChallenge');
    const challengeResult = await createChallenge({ pubkeyHex });
    const { challenge } = challengeResult.data;

    // Step 2: Sign the challenge locally with the secret key
    const unsignedEvent = {
      kind: AUTH_EVENT_KIND,
      pubkey: pubkeyHex,
      created_at: Math.floor(Date.now() / 1000),
      tags: [['challenge', challenge]],
      content: challenge,
    };

    const serialized = JSON.stringify([0, unsignedEvent.pubkey, unsignedEvent.created_at, unsignedEvent.kind, unsignedEvent.tags, unsignedEvent.content]);
    const hash = noble.sha256(new TextEncoder().encode(serialized));
    const id = Array.from(hash).map(b => b.toString(16).padStart(2, '0')).join('');
    const sigBytes = noble.schnorr.sign(id, secretKeyHex);
    const sigHex = Array.from(sigBytes).map(b => b.toString(16).padStart(2, '0')).join('');

    const signedEvent = {
      ...unsignedEvent,
      id,
      sig: sigHex,
    };

    // Step 3: Verify signature and get Firebase token
    const verifyNostrAndCreateToken = httpsCallable(functions, 'verifyNostrAndCreateToken');
    const verifyResult = await verifyNostrAndCreateToken({
      signedEvent,
      challenge,
    });

    // Step 4: Sign in to Firebase
    const userCredential = await signInWithCustomToken(firebaseAuth, verifyResult.data.token);

    // Share auth token across subdomains
    try {
      document.cookie = `mim_auth_token=${encodeURIComponent(verifyResult.data.token)}; domain=.magicinternetmath.com; path=/; max-age=3600; secure; samesite=lax`;
    } catch (err) {
      console.debug('Failed to set cross-subdomain auth cookie:', err);
    }

    // Read custom claims
    const idTokenResult = await userCredential.user.getIdTokenResult();
    const claims = idTokenResult.claims || {};

    // Update state
    authState.isAuthenticated = true;
    authState.npub = userNpub;
    authState.isPremium = claims.isPremium === true;
    authState.isAdmin = claims.isAdmin === true;
    authState.subscriptionPlan = claims.subscriptionPlan || null;

    // Store auth state
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ npub: userNpub }));
    } catch (err) {
      console.warn('Failed to store auth state:', err);
    }

    // Clear nsec input UI state
    const container = document.getElementById('nostr-auth-container');
    if (container) {
      container.dataset.showNsec = 'false';
      container.dataset.showBunker = 'false';
    }

    updateGlobalAuthState();

    // Fetch profile from relays, then sync scores
    await fetchNostrProfile(pubkeyHex);
    syncScoresToFirebase();
    syncAllCourses(verifyResult.data.token);

  } catch (err) {
    console.error('Nsec connect error:', err);
    alert('Failed to sign in: ' + (err.message || 'Unknown error'));
  } finally {
    authState.isConnecting = false;
    updateAuthUI();
  }
}

// Disconnect
async function disconnect() {
  try {
    const { getAuth, signOut } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
    const auth = getAuth(window.firebaseApp);
    await signOut(auth);

    // Clear stored auth state
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (err) {
      console.warn('Failed to clear auth state:', err);
    }

    // Clear any active bunker connection
    if (activeBunkerClient) {
      activeBunkerClient.disconnect();
      activeBunkerClient = null;
    }

    authState.isAuthenticated = false;
    authState.npub = null;
    authState.displayName = null;
    authState.isPremium = false;
    authState.isAdmin = false;
    updateGlobalAuthState();
    updateAuthUI();
  } catch (err) {
    console.error('Disconnect error:', err);
  }
}

// Fetch profile from Nostr relays
async function fetchNostrProfile(pubkeyHex) {
  const relays = [
    'wss://relay.damus.io',
    'wss://relay.nostr.band',
    'wss://nos.lol',
  ];

  for (const relayUrl of relays) {
    try {
      const profile = await new Promise((resolve) => {
        let cleaned = false;
        let ws = null;
        let timeoutId = null;

        const cleanup = () => {
          if (cleaned) return;
          cleaned = true;
          if (timeoutId) clearTimeout(timeoutId);
          if (ws && ws.readyState !== WebSocket.CLOSED) ws.close();
        };

        timeoutId = setTimeout(() => {
          cleanup();
          resolve(null);
        }, 5000);

        try {
          ws = new WebSocket(relayUrl);
        } catch (err) {
          cleanup();
          resolve(null);
          return;
        }

        const subId = Math.random().toString(36).substring(2, 15);

        ws.onopen = () => {
          if (cleaned || !ws) return;
          ws.send(JSON.stringify(['REQ', subId, { kinds: [0], authors: [pubkeyHex], limit: 1 }]));
        };

        ws.onmessage = (event) => {
          if (cleaned) return;
          try {
            const data = JSON.parse(event.data);
            if (data[0] === 'EVENT' && data[1] === subId) {
              const content = JSON.parse(data[2].content);
              if (typeof content !== 'object' || content === null) {
                cleanup();
                resolve(null);
                return;
              }
              cleanup();
              const safeName = typeof content.name === 'string' ? content.name.slice(0, 100) : undefined;
              const safeDisplayName = typeof content.display_name === 'string' ? content.display_name.slice(0, 100) : undefined;
              resolve({
                name: safeName || safeDisplayName,
                display_name: safeDisplayName,
              });
            } else if (data[0] === 'EOSE') {
              cleanup();
              resolve(null);
            }
          } catch (err) {
            // Continue listening
          }
        };

        ws.onerror = () => {
          cleanup();
          resolve(null);
        };

        ws.onclose = () => {
          if (!cleaned) {
            cleanup();
            resolve(null);
          }
        };
      });

      if (profile) {
        authState.displayName = profile.display_name || profile.name;
        // Persist displayName to localStorage so auth listener can restore it
        try {
          const stored = localStorage.getItem(AUTH_STORAGE_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            const safeName = typeof authState.displayName === 'string'
              ? authState.displayName.slice(0, 100).replace(/[<>"'&]/g, '')
              : null;
            parsed.displayName = safeName;
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(parsed));
          }
        } catch (err) {
          console.debug('Failed to persist displayName:', err);
        }
        updateGlobalAuthState();
        updateAuthUI();
        return;
      }
    } catch (err) {
      console.debug('Failed to fetch profile from', relayUrl, err);
    }
  }
}

// Initialize auth
async function initNostrAuth() {
  // Wait for extension
  const hasExt = await waitForNostrExtension(3000);
  authState.hasExtension = hasExt;
  authState.extensionChecked = true;
  updateAuthUI();

  // Listen for Firebase auth state changes
  try {
    const { getAuth, onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
    const auth = getAuth(window.firebaseApp);

    onAuthStateChanged(auth, async (user) => {
      if (user) {
        authState.isAuthenticated = true;
        authState.uid = user.uid;

        // Detect auth method: email users have user.email and no Nostr npub format
        const isEmailUser = user.email && !user.uid.startsWith('npub');
        if (isEmailUser) {
          authState.npub = null;
          authState.email = user.email;
          authState.displayName = user.email;
        } else {
          authState.npub = user.uid;
          authState.email = null;
        }

        // Read custom claims
        try {
          const idTokenResult = await user.getIdTokenResult();
          authState.isPremium = idTokenResult.claims.isPremium === true;
          authState.isAdmin = idTokenResult.claims.isAdmin === true;
          authState.subscriptionPlan = idTokenResult.claims.subscriptionPlan || null;
        } catch (err) {
          console.debug('Failed to read claims:', err);
        }

        // Restore display name from storage (Nostr users only)
        if (!isEmailUser) {
          try {
            const stored = localStorage.getItem(AUTH_STORAGE_KEY);
            if (stored) {
              const parsed = JSON.parse(stored);
              if (parsed.displayName) {
                authState.displayName = parsed.displayName;
              }
            }
          } catch (err) {
            console.debug('Storage read error:', err);
          }
        }

        // Refresh the cross-subdomain auth cookie and sync all courses.
        if (!isEmailUser) {
          refreshCookieAndSync();
        }
      } else {
        authState.isAuthenticated = false;
        authState.npub = null;
        authState.uid = null;
        authState.email = null;
        authState.displayName = null;
        authState.isPremium = false;
        authState.isAdmin = false;
      }
      updateGlobalAuthState();
      updateAuthUI();
    });
  } catch (err) {
    console.error('Failed to initialize auth listener:', err);
  }
}

// Export functions to window for HTML onclick handlers
window.nostrAuthConnect = connect;
window.nostrAuthConnectBunker = connectWithBunker;
window.nostrAuthConnectNsec = connectWithNsec;
window.nostrAuthDisconnect = disconnect;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNostrAuth);
} else {
  initNostrAuth();
}
