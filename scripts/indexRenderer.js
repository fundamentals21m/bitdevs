/**
 * Renders the dynamic parts of the Philly BitDevs landing page:
 *   - About panel (markdown from Firebase pageContent.about)
 *   - Recent Transactions panel (resources table)
 *
 * Pulls from Firebase (callable: getBitdevsContent) and falls back to the
 * static seed in content.js if Firebase is unreachable.
 */

import { CONTENT as STATIC_CONTENT } from './content.js';
import { marked } from 'https://esm.sh/marked@12';

marked.setOptions({ gfm: true, breaks: false });

const HOST = document.getElementById('tx-table-host');
const COUNT_LINE = document.getElementById('tx-count-line');
const RESOURCE_COUNT = document.getElementById('resource-count');
const ABOUT_HOST = document.getElementById('about-content');

const STATIC_ABOUT =
  'Philly BitDevs is a monthly socratic seminar on Bitcoin protocol research. ' +
  'We read the bitcoindev mailing list, dissect BIPs, and argue about mempool policy. ' +
  'Hybrid (in-person + online) once a venue is set.\n\n' +
  'If you run a node, follow Bitcoin Optech, or maintain your own setup — you\'ll find your people here. ' +
  'No slides. No sponsors. No-frills socratic seminar in the spirit of the original ' +
  '[BitDevs NYC](https://bitdevs.org/).';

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
  items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const rows = items.map(item => {
    const type = TYPE_MAP[item.category] || { class: '', label: item.category || 'item' };
    const href = `href="${escapeHtml(item.url)}"`;
    return `
      <tr class="tx-row">
        <td>
          <a class="hash" ${href}>${escapeHtml(fakeHash(item.id))}</a>
          <span class="topic">${escapeHtml(item.title)}</span>
        </td>
        <td><span class="type-badge ${type.class}">${escapeHtml(type.label)}</span></td>
        <td><span class="desc">${escapeHtml(item.description)}</span></td>
        <td class="link-cell"><a ${href}>→</a></td>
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

function renderAbout(markdown) {
  if (!ABOUT_HOST) return;
  const md = (typeof markdown === 'string' && markdown.trim()) ? markdown : STATIC_ABOUT;
  ABOUT_HOST.innerHTML = marked.parse(md);
}

async function loadFromFirebase() {
  if (typeof window.callFunction !== 'function') return null;
  try {
    const data = await window.callFunction('getBitdevsContent');
    if (data && typeof data === 'object') return data;
  } catch (err) {
    console.warn('[bitdevs] Falling back to static content:', err?.message || err);
  }
  return null;
}

async function init() {
  const remote = await loadFromFirebase();
  const allItems = Array.isArray(remote?.items) ? remote.items : STATIC_CONTENT;
  const aboutMd = remote?.pageContent?.about ?? null;

  const enabled = allItems.filter(item => item.enabled);
  const total = allItems.length;
  if (COUNT_LINE) COUNT_LINE.textContent = `${enabled.length} of ${total} indexed · sorted by order`;
  if (RESOURCE_COUNT) RESOURCE_COUNT.textContent = String(enabled.length);

  renderAbout(aboutMd);
  if (HOST) renderTable(enabled);
}

init();
