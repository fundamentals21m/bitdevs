/**
 * Renders the Resources section on the Philly BitDevs landing page.
 * Pulls from Firebase (callable: getBitdevsContent) and falls back to
 * the static seed in content.js if Firebase is unreachable.
 */

import { CONTENT as STATIC_CONTENT, CATEGORIES } from './content.js';

const RESOURCES_LIST = document.getElementById('resources-list');

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderEmpty() {
  RESOURCES_LIST.innerHTML = `
    <div class="resources-empty">
      No resources are currently published. The admin can enable items in the
      <a href="admin.html">admin panel</a>.
    </div>`;
}

function renderItems(items) {
  if (!items.length) return renderEmpty();

  // Group by category, preserving CATEGORIES order then any unknowns at the end
  const byCategory = new Map();
  for (const cat of CATEGORIES) byCategory.set(cat.id, []);
  for (const item of items) {
    if (!byCategory.has(item.category)) byCategory.set(item.category, []);
    byCategory.get(item.category).push(item);
  }

  const html = [];
  for (const [catId, list] of byCategory) {
    if (!list.length) continue;
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const cat = CATEGORIES.find(c => c.id === catId);
    if (cat) {
      html.push(`
        <div class="resource-category" style="grid-column: 1 / -1; margin-top: 1rem;">
          <h3 style="margin: 0 0 0.25rem; font-size: 1.05rem;">${escapeHtml(cat.title)}</h3>
          <p style="margin: 0; color: var(--text-secondary, #94a3b8); font-size: 0.9rem;">${escapeHtml(cat.subtitle)}</p>
        </div>`);
    }
    for (const item of list) {
      const isExternal = item.hosting === 'external';
      html.push(`
        <a class="resource-card" href="${escapeHtml(item.url)}" ${isExternal ? 'target="_blank" rel="noopener"' : ''}>
          <span class="badge ${isExternal ? 'external' : ''}">${isExternal ? 'External' : 'Hosted Here'}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </a>`);
    }
  }
  RESOURCES_LIST.innerHTML = html.join('');
}

async function loadFromFirebase() {
  if (typeof window.callFunction !== 'function') return null;
  try {
    const data = await window.callFunction('getBitdevsContent');
    if (Array.isArray(data?.items)) return data.items;
  } catch (err) {
    console.warn('[bitdevs] Falling back to static content:', err?.message || err);
  }
  return null;
}

async function init() {
  if (!RESOURCES_LIST) return;
  const remote = await loadFromFirebase();
  const items = (remote ?? STATIC_CONTENT).filter(item => item.enabled);
  renderItems(items);
}

init();
