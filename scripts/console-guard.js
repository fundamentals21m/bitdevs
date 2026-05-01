/**
 * Console guard for production environments.
 * Silences console.log, console.warn, and console.debug in production.
 * console.error is always preserved for critical error reporting.
 * Load this script BEFORE other scripts.
 */
(function() {
  const isProduction = !(
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );

  if (isProduction) {
    const noop = function() {};
    console.log = noop;
    console.warn = noop;
    console.debug = noop;
    // console.error is intentionally preserved
  }
})();
