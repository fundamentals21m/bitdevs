import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-functions.js';
import { initializeAppCheck, ReCaptchaV3Provider } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app-check.js';
import { firebaseConfig } from './firebase-config.js';

// Firebase app instance (singleton) - make it global for nostrAuth.js
window.firebaseApp = null;
window.appCheckInitialized = false;

// Initialize Firebase and App Check together
function ensureFirebaseInitialized() {
  if (!window.firebaseApp) {
    window.firebaseApp = initializeApp(firebaseConfig);
  }
  // Skip App Check on localhost (reCAPTCHA doesn't work locally)
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (!window.appCheckInitialized && !isLocalhost) {
    initializeAppCheck(window.firebaseApp, {
      provider: new ReCaptchaV3Provider('6LcXylwsAAAAAFsnYhXfOcG7vv8j1w65M_m5XwO1'),
      isTokenAutoRefreshEnabled: true
    });
    window.appCheckInitialized = true;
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
