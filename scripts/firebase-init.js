import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js';
import { firebaseConfig } from './firebase-config.js';

// Firebase app instance (singleton) - make it global for nostrAuth.js
window.firebaseApp = null;

// App Check is intentionally disabled on this site. The shared reCAPTCHA v3
// site key used by magicinternetmath.com isn't registered for
// bitdevs.magicinternetmath.com, so App Check would 400 on token exchange.
// None of the callable functions we invoke (bitdevsContent, isBitdevsAdmin,
// nostrAuth) enforce App Check, so skipping init is safe and avoids console
// noise.
function ensureFirebaseInitialized() {
  if (!window.firebaseApp) {
    window.firebaseApp = initializeApp(firebaseConfig);
  }
}

// Generic function caller for any Firebase callable function
window.callFunction = async function(name, data = {}) {
  try {
    // Initialize Firebase and App Check
    ensureFirebaseInitialized();
    const functions = getFunctions(window.firebaseApp);
    const fn = httpsCallable(functions, name);
    const result = await fn(data);
    return result.data;
  } catch (error) {
    console.error(`${name} error:`, error);
    throw error;
  }
};

// Initialize Firebase eagerly so nostrAuth.js can use it
ensureFirebaseInitialized();
