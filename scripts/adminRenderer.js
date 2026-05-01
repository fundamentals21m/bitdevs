/**
 * Admin GUI for Philly BitDevs.
 * Lists curated resources, lets admin toggle enabled/disabled, edit metadata,
 * reorder via drag, and save the whole list back to Firebase.
 */

import { CONTENT as STATIC_CONTENT } from './content.js';

const LOADING = document.getElementById('loading-state');
const DENIED = document.getElementById('access-denied');
const ADMIN = document.getElementById('admin-content');
const LIST = document.getElementById('content-list');
const SAVE_BTN = document.getElementById('save-btn');
const SYNC = document.getElementById('sync-indicator');

let state = []; // current working list of items
let dirty = false;

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setSync(state, text) {
  SYNC.classList.remove('dirty', 'error', 'saving');
  if (state) SYNC.classList.add(state);
  SYNC.querySelector('.sync-text').textContent = text;
}

function markDirty() {
  dirty = true;
  SAVE_BTN.disabled = false;
  setSync('dirty', 'Unsaved changes');
}

function markClean() {
  dirty = false;
  SAVE_BTN.disabled = true;
  setSync(null, 'Saved');
}

function showAdminUI() {
  LOADING.style.display = 'none';
  DENIED.style.display = 'none';
  ADMIN.style.display = '';
}

function showDenied() {
  LOADING.style.display = 'none';
  ADMIN.style.display = 'none';
  DENIED.style.display = '';
}

function renderRow(item, index) {
  const row = document.createElement('div');
  row.className = 'content-row' + (item.enabled ? '' : ' disabled');
  row.draggable = true;
  row.dataset.index = String(index);
  row.innerHTML = `
    <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
    <div class="content-meta">
      <div class="title-row">
        <span class="title">${escapeHtml(item.title)}</span>
        <span class="id">${escapeHtml(item.id)}</span>
        <span class="hosting-badge ${escapeHtml(item.hosting)}">${escapeHtml(item.hosting)}</span>
      </div>
      <p class="description">${escapeHtml(item.description)}</p>
      <div class="url">${escapeHtml(item.url)}</div>
    </div>
    <button class="edit-btn" data-action="edit">Edit</button>
    <label class="toggle">
      <input type="checkbox" ${item.enabled ? 'checked' : ''} data-action="toggle">
      <span class="slider"></span>
    </label>
  `;

  row.querySelector('[data-action="toggle"]').addEventListener('change', (e) => {
    state[index].enabled = e.target.checked;
    row.classList.toggle('disabled', !e.target.checked);
    markDirty();
  });

  row.querySelector('[data-action="edit"]').addEventListener('click', () => openEdit(index));

  // Drag-and-drop reordering
  row.addEventListener('dragstart', (e) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
    row.classList.add('dragging');
  });
  row.addEventListener('dragend', () => row.classList.remove('dragging'));
  row.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  });
  row.addEventListener('drop', (e) => {
    e.preventDefault();
    const from = Number(e.dataTransfer.getData('text/plain'));
    const to = index;
    if (from === to) return;
    const [moved] = state.splice(from, 1);
    state.splice(to, 0, moved);
    state.forEach((it, i) => { it.order = (i + 1) * 10; });
    markDirty();
    render();
  });

  return row;
}

function openEdit(index) {
  const item = state[index];
  const form = document.createElement('div');
  form.className = 'edit-form';
  form.innerHTML = `
    <label>Title <input name="title" value="${escapeHtml(item.title)}"></label>
    <label>Description <textarea name="description">${escapeHtml(item.description)}</textarea></label>
    <div class="row">
      <label>Category
        <select name="category">
          <option value="protocol-research" ${item.category === 'protocol-research' ? 'selected' : ''}>Protocol Research</option>
          <option value="reference" ${item.category === 'reference' ? 'selected' : ''}>Reference</option>
          <option value="guide" ${item.category === 'guide' ? 'selected' : ''}>Guide</option>
          <option value="tool" ${item.category === 'tool' ? 'selected' : ''}>Tool</option>
        </select>
      </label>
      <label>Hosting
        <select name="hosting">
          <option value="internal" ${item.hosting === 'internal' ? 'selected' : ''}>Internal (/content/&lt;id&gt;/)</option>
          <option value="external" ${item.hosting === 'external' ? 'selected' : ''}>External (link out)</option>
        </select>
      </label>
    </div>
    <label>URL <input name="url" value="${escapeHtml(item.url)}"></label>
    <div class="actions">
      <button type="button" class="btn-secondary btn-small" data-action="cancel">Cancel</button>
      <button type="button" class="btn-primary btn-small" data-action="apply">Apply</button>
    </div>
  `;

  const row = LIST.querySelector(`.content-row[data-index="${index}"]`);
  row.after(form);

  form.querySelector('[data-action="cancel"]').addEventListener('click', () => form.remove());
  form.querySelector('[data-action="apply"]').addEventListener('click', () => {
    const data = Object.fromEntries(new FormData(Object.assign(document.createElement('form'), {
      // we use querySelectors instead, simpler:
    })));
    state[index] = {
      ...state[index],
      title: form.querySelector('[name="title"]').value.trim(),
      description: form.querySelector('[name="description"]').value.trim(),
      category: form.querySelector('[name="category"]').value,
      hosting: form.querySelector('[name="hosting"]').value,
      url: form.querySelector('[name="url"]').value.trim(),
    };
    form.remove();
    markDirty();
    render();
  });
}

function render() {
  LIST.innerHTML = '';
  state.forEach((item, i) => LIST.appendChild(renderRow(item, i)));
}

async function loadContent() {
  // Try Firebase first, fall back to static seed
  if (typeof window.callFunction === 'function') {
    try {
      const data = await window.callFunction('getBitdevsContent');
      if (Array.isArray(data?.items)) return data.items;
    } catch (err) {
      console.warn('[bitdevs admin] getBitdevsContent failed, using static seed:', err?.message || err);
    }
  }
  return STATIC_CONTENT.map(item => ({ ...item }));
}

async function save() {
  if (!dirty) return;
  setSync('saving', 'Saving…');
  SAVE_BTN.disabled = true;
  try {
    if (typeof window.callFunction !== 'function') {
      throw new Error('Firebase not initialized');
    }
    await window.callFunction('updateBitdevsContent', { items: state });
    markClean();
  } catch (err) {
    console.error('[bitdevs admin] save failed:', err);
    setSync('error', `Save failed: ${err.message || err}`);
    SAVE_BTN.disabled = false;
  }
}

async function checkAdmin() {
  // Wait briefly for nostrAuth to resolve current user, then ask Firebase
  // whether they're a bitdevs admin.
  for (let i = 0; i < 30; i++) {
    if (window.nostrAuthState?.npub) break;
    await new Promise(r => setTimeout(r, 100));
  }
  const npub = window.nostrAuthState?.npub;
  if (!npub) return false;
  if (typeof window.callFunction !== 'function') return false;
  try {
    const result = await window.callFunction('isBitdevsAdmin', { npub });
    return !!result?.isAdmin;
  } catch (err) {
    console.warn('[bitdevs admin] isBitdevsAdmin failed:', err?.message || err);
    return false;
  }
}

async function init() {
  const isAdmin = await checkAdmin();
  if (!isAdmin) return showDenied();
  showAdminUI();
  state = await loadContent();
  state.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  render();
  markClean();
  SAVE_BTN.addEventListener('click', save);
}

init();
