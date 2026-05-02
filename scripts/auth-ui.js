/**
 * Post-processes the auth UI rendered by nostrAuth.js so the navbar shows just
 * one primary button (Connect, or nsec if no extension), with a "▾" chevron
 * that pops the alternative sign-in methods into a menu.
 *
 * nostrAuth rebuilds #nostr-auth-container on every state change, so we use a
 * MutationObserver to re-apply the enhancement after each render.
 */

const container = document.getElementById('nostr-auth-container');
if (container) {
  const observer = new MutationObserver(enhanceAuthUI);
  observer.observe(container, { childList: true, subtree: false });
  // Also try on initial load (in case nostrAuth ran before this script)
  enhanceAuthUI();
}

function enhanceAuthUI() {
  const wrapper = container.firstElementChild;
  if (!wrapper || wrapper.tagName !== 'DIV') return;
  if (wrapper.dataset.enhanced === 'true') return;

  // Heuristic: only enhance the multi-option signed-out state, which has 2+
  // direct children (buttons / links). Skip "Connecting..." (1 child) and
  // signed-in (npub + disconnect, but that's a wrapper of children that
  // includes a span — we detect by checking for a span as first child).
  if (wrapper.firstElementChild?.tagName === 'SPAN') return; // signed-in
  const interactive = Array.from(wrapper.children).filter(
    el => el.tagName === 'BUTTON' || el.tagName === 'A'
  );
  if (interactive.length < 2) return;

  wrapper.dataset.enhanced = 'true';

  const [primary, ...rest] = interactive;

  // Build the "▾" toggle
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'auth-more';
  toggle.setAttribute('aria-label', 'More sign-in options');
  toggle.setAttribute('aria-haspopup', 'true');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = '▾';

  // Move the alternatives into a popover
  const popover = document.createElement('div');
  popover.className = 'auth-popover';
  popover.setAttribute('role', 'menu');
  rest.forEach(el => popover.appendChild(el));

  // Toggle behavior
  function setOpen(open) {
    popover.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!popover.classList.contains('open'));
  });
  // Click-outside to close
  document.addEventListener('click', (e) => {
    if (!popover.contains(e.target) && e.target !== toggle) {
      setOpen(false);
    }
  }, { capture: true });
  // Escape to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  // Closing after a click on a sub-action
  popover.addEventListener('click', () => setOpen(false));

  // Group the primary + toggle so they sit flush; popover positions absolutely
  const group = document.createElement('div');
  group.className = 'auth-primary-group';
  group.appendChild(primary);
  group.appendChild(toggle);
  group.appendChild(popover);
  wrapper.appendChild(group);
}
