// ===== Tab switching =====
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(tab).classList.add('active');
  });
});

// ===== Race status =====
const STATUSES = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'active',   label: 'Race In Progress' },
  { key: 'finished', label: 'Race Finished' },
  { key: 'over',     label: 'Season Over' },
];

function loadStatus() {
  return localStorage.getItem('barkley2026_status') || 'upcoming';
}

function saveStatus(key) {
  localStorage.setItem('barkley2026_status', key);
}

function renderStatus(key) {
  const s = STATUSES.find(s => s.key === key) || STATUSES[0];
  const dot = document.getElementById('statusDot');
  const text = document.getElementById('statusText');
  dot.className = 'status-dot ' + s.key;
  text.textContent = s.label;
}

let currentStatusIdx = STATUSES.findIndex(s => s.key === loadStatus());
if (currentStatusIdx < 0) currentStatusIdx = 0;
renderStatus(STATUSES[currentStatusIdx].key);

document.getElementById('statusCycleBtn').addEventListener('click', () => {
  currentStatusIdx = (currentStatusIdx + 1) % STATUSES.length;
  const key = STATUSES[currentStatusIdx].key;
  saveStatus(key);
  renderStatus(key);
});

// ===== Updates tracker =====
const STORAGE_KEY = 'barkley2026_updates';

function loadUpdates() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUpdates(updates) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updates));
}

const BADGE_LABELS = {
  start:  'Start',
  finish: 'Finish',
  dnf:    'DNF',
  loop:   'Loop',
  info:   'Info',
};

function buildUpdateCard(update) {
  const card = document.createElement('div');
  card.className = `update-card type-${update.type}`;
  card.dataset.id = update.id;

  const meta = document.createElement('div');
  meta.className = 'update-meta';

  const timeEl = document.createElement('div');
  timeEl.className = 'update-time';
  timeEl.textContent = update.time || '—';

  const badge = document.createElement('div');
  badge.className = `update-badge badge-${update.type}`;
  badge.textContent = BADGE_LABELS[update.type] || update.type;

  meta.appendChild(timeEl);
  meta.appendChild(badge);

  const body = document.createElement('div');
  body.className = 'update-body';
  body.textContent = update.text;

  const del = document.createElement('button');
  del.className = 'update-delete';
  del.title = 'Delete';
  del.textContent = '×';
  del.addEventListener('click', () => deleteUpdate(update.id));

  card.appendChild(meta);
  card.appendChild(body);
  card.appendChild(del);

  return card;
}

function renderFeed() {
  const feed = document.getElementById('updatesFeed');
  const empty = document.getElementById('emptyState');
  const updates = loadUpdates();

  // Remove all non-empty-state children
  Array.from(feed.children).forEach(child => {
    if (child.id !== 'emptyState') child.remove();
  });

  if (updates.length === 0) {
    empty.style.display = '';
    return;
  }

  empty.style.display = 'none';

  // Newest first
  [...updates].reverse().forEach(update => {
    feed.insertBefore(buildUpdateCard(update), empty);
  });
}

function addUpdate() {
  const time = document.getElementById('updateTime').value.trim();
  const type = document.getElementById('updateType').value;
  const text = document.getElementById('updateText').value.trim();

  if (!text) {
    document.getElementById('updateText').focus();
    return;
  }

  const updates = loadUpdates();
  updates.push({
    id: Date.now().toString(),
    time: time || new Date().toLocaleTimeString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }),
    type,
    text,
  });
  saveUpdates(updates);

  document.getElementById('updateTime').value = '';
  document.getElementById('updateText').value = '';
  document.getElementById('updateType').value = 'info';

  renderFeed();
}

function deleteUpdate(id) {
  const updates = loadUpdates().filter(u => u.id !== id);
  saveUpdates(updates);
  renderFeed();
}

document.getElementById('addUpdateBtn').addEventListener('click', addUpdate);

document.getElementById('updateText').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) addUpdate();
});

document.getElementById('clearAllBtn').addEventListener('click', () => {
  if (confirm('Clear all 2026 race updates?')) {
    saveUpdates([]);
    renderFeed();
  }
});

// Initial render
renderFeed();
