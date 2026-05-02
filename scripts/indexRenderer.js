/**
 * Renders the Resources section on the Philly BitDevs landing page as a
 * mempool-style transaction table. Pulls from Firebase (callable:
 * getBitdevsContent) and falls back to the static seed in content.js.
 */

import { CONTENT as STATIC_CONTENT } from './content.js';

const HOST = document.getElementById('tx-table-host');
const COUNT_LINE = document.getElementById('tx-count-line');
const RESOURCE_COUNT = document.getElementById('resource-count');

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generate a stable fake-hash from an item id, like 0xcvnts…06ce.
 * Deterministic so the page is stable across reloads.
 */
function fakeHash(id) {
  // 5-char prefix from id (alphanum), then 4-hex suffix from a simple hash
  const prefix = (id || '').replace(/[^a-z0-9]/gi, '').slice(0, 5).padEnd(5, '0').toLowerCase();
  let h = 0;
  for (let i = 0; i < (id || '').length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
  const suffix = (h >>> 0).toString(16).padStart(8, '0').slice(-4);
  return `0x${prefix}…${suffix}`;
}

const TYPE_MAP = {
  'protocol-research': { class: 'research',  label: 'research' },
  'reference':         { class: 'reference', label: 'reference' },
  'tool':              { class: 'tool',      label: 'tool' },
  'guide':             { class: 'guide',     label: 'guide' },
};

function renderEmpty() {
  HOST.innerHTML = `
    <div class="tx-empty">
      No transactions yet — admin can publish from
      <a href="admin.html">/admin</a>.
    </div>`;
  if (COUNT_LINE) COUNT_LINE.textContent = '0 indexed · awaiting publication';
  if (RESOURCE_COUNT) RESOURCE_COUNT.textContent = '0';
}

function renderTable(items) {
  if (!items.length) return renderEmpty();

  // sort by order ascending
  items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const rows = items.map(item => {
    const type = TYPE_MAP[item.category] || { class: '', label: item.category || 'item' };
    const isExternal = item.hosting === 'external';
    const linkAttrs = isExternal
      ? `href="${escapeHtml(item.url)}" target="_blank" rel="noopener"`
      : `href="${escapeHtml(item.url)}"`;
    const linkCell = isExternal
      ? `<span class="ext">ext ↗</span>`
      : `→`;
    return `
      <tr class="tx-row">
        <td>
          <a class="hash" ${linkAttrs}>${escapeHtml(fakeHash(item.id))}</a>
          <span class="topic">${escapeHtml(item.title)}</span>
        </td>
        <td><span class="type-badge ${type.class}">${escapeHtml(type.label)}</span></td>
        <td><span class="desc">${escapeHtml(item.description)}</span></td>
        <td class="link-cell"><a ${linkAttrs}>${linkCell}</a></td>
      </tr>`;
  }).join('');

  HOST.innerHTML = `
    <table class="tx-table">
      <thead>
        <tr>
          <th style="width: 28%;">tx · topic</th>
          <th style="width: 14%;">type</th>
          <th>description</th>
          <th style="width: 10%; text-align: right;">link</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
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
  if (!HOST) return;
  const remote = await loadFromFirebase();
  const allItems = remote ?? STATIC_CONTENT;
  const enabled = allItems.filter(item => item.enabled);

  // Always update header counts based on what's enabled (drives transparency)
  const total = allItems.length;
  if (COUNT_LINE) COUNT_LINE.textContent = `${enabled.length} of ${total} indexed · sorted by order`;
  if (RESOURCE_COUNT) RESOURCE_COUNT.textContent = String(enabled.length);

  renderTable(enabled);
}

init();
