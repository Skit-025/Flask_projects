let allNotesCache = [];

function logout() {
  localStorage.removeItem('access_token');
  window.location.href = '/login';
}

const canopyColors = [
  { top: '#ec4899', border: '#be185d' }, // Pink
  { top: '#38bdf8', border: '#0284c7' }, // Cyan
  { top: '#fbbf24', border: '#d97706' }, // Amber
  { top: '#a855f7', border: '#7e22ce' }, // Purple
  { top: '#34d399', border: '#059669' }  // Emerald
];

function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  const toastIcon = document.getElementById('toastIcon');

  toastMsg.textContent = message;
  toastIcon.className = isError ? 'fa-solid fa-circle-exclamation text-rose-400 text-base' : 'fa-solid fa-circle-check text-cyan-400 text-base';

  toast.classList.remove('translate-y-20', 'opacity-0');
  setTimeout(() => toast.classList.add('translate-y-20', 'opacity-0'), 3000);
}

// Trigger air drop drop animation when note is created
function triggerAirDropAnimation() {
  const dropEl = document.createElement('div');
  dropEl.className = 'falling-air-drop left-1/2 -translate-x-1/2';
  dropEl.innerHTML = `
    <div class="flex flex-col items-center">
      <svg viewBox="0 0 60 30" class="w-16 h-8 filter drop-shadow-[0_10px_20px_rgba(236,72,153,0.6)]">
        <path d="M 0 25 Q 30 -5 60 25 Z" fill="#ec4899" stroke="#be185d" stroke-width="1.5"/>
        <line x1="2" y1="23" x2="30" y2="30" stroke="#ffffff" stroke-width="1"/>
        <line x1="20" y1="23" x2="30" y2="30" stroke="#ffffff" stroke-width="1"/>
        <line x1="40" y1="23" x2="30" y2="30" stroke="#ffffff" stroke-width="1"/>
        <line x1="58" y1="23" x2="30" y2="30" stroke="#ffffff" stroke-width="1"/>
      </svg>
      <div class="w-12 h-14 bg-white rounded-lg shadow-2xl border border-slate-300 p-1 flex flex-col justify-between -mt-1">
        <div class="h-1.5 bg-pink-500 rounded-sm w-3/4"></div>
        <div class="space-y-1">
          <div class="h-1 bg-slate-300 rounded-sm w-full"></div>
          <div class="h-1 bg-slate-300 rounded-sm w-4/5"></div>
          <div class="h-1 bg-slate-300 rounded-sm w-2/3"></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(dropEl);

  setTimeout(() => dropEl.remove(), 1800);
}

function getAuthHeaders() {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
}

function getNotes() {
  const token = localStorage.getItem('access_token');
  if (!token) {
    window.location.href = '/login';
    return;
  }

  fetch('/notes', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
    .then(res => {
      if (res.status === 401) {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
        throw new Error('Unauthorized');
      }
      return res.json();
    })
    .then(data => {
      const emptyState = document.getElementById('emptyState');
      const noteCount = document.getElementById('noteCount');

      if (!Array.isArray(data) || data.length === 0) {
        allNotesCache = [];
        noteCount.textContent = '0 Notes';
        emptyState.classList.remove('hidden');
        document.getElementById('notes').innerHTML = '';
        return;
      }

      emptyState.classList.add('hidden');
      allNotesCache = data;
      noteCount.textContent = `${data.length} ${data.length === 1 ? 'Note' : 'Notes'}`;
      renderNotesList(data);
    })
    .catch(err => {
      console.error(err);
      if (err.message !== 'Unauthorized') {
        showToast('Failed to load notes', true);
      }
    });
}

function renderNotesList(dataList) {
  const notesDiv = document.getElementById('notes');
  notesDiv.innerHTML = '';

  if (dataList.length === 0) {
    document.getElementById('emptyState').classList.remove('hidden');
    return;
  }
  document.getElementById('emptyState').classList.add('hidden');

  dataList.forEach((note, idx) => {
    const colorScheme = canopyColors[idx % canopyColors.length];

    const card = document.createElement('div');
    card.className = 'parachute-note-card p-5 relative flex flex-col justify-between min-h-[190px]';
    card.style.animationDelay = `${idx * 0.1}s`;

    // Floating Parachute Canopy Illustration on top of each card
    const canopyDiv = document.createElement('div');
    canopyDiv.className = 'absolute -top-7 left-1/2 -translate-x-1/2 pointer-events-none canopy-sway';
    canopyDiv.innerHTML = `
      <svg viewBox="0 0 60 30" class="w-12 h-6 filter drop-shadow">
        <path d="M 0 25 Q 30 -5 60 25 Z" fill="${colorScheme.top}" stroke="${colorScheme.border}" stroke-width="1.5"/>
        <line x1="2" y1="23" x2="30" y2="30" stroke="#475569" stroke-width="0.8"/>
        <line x1="20" y1="23" x2="30" y2="30" stroke="#475569" stroke-width="0.8"/>
        <line x1="40" y1="23" x2="30" y2="30" stroke="#475569" stroke-width="0.8"/>
        <line x1="58" y1="23" x2="30" y2="30" stroke="#475569" stroke-width="0.8"/>
      </svg>
    `;

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'space-y-2 mt-1';

    const h3 = document.createElement('h3');
    h3.className = 'text-sm font-bold text-slate-900 border-b border-slate-200 pb-1.5 line-clamp-2';
    h3.textContent = note.title; // XSS safe

    const p = document.createElement('p');
    p.className = 'text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words line-clamp-4';
    p.textContent = note.content; // XSS safe

    contentWrapper.appendChild(h3);
    contentWrapper.appendChild(p);

    // Actions
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'flex items-center justify-between pt-3 border-t border-slate-200 mt-4';

    const noteBadge = document.createElement('span');
    noteBadge.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600';
    noteBadge.textContent = `NOTE #${idx + 1}`;

    const btnGroup = document.createElement('div');
    btnGroup.className = 'flex items-center gap-1.5';

    const editBtn = document.createElement('button');
    editBtn.className = 'p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-semibold cursor-pointer transition-colors';
    editBtn.title = 'Edit';
    editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
    editBtn.onclick = () => fillUpdateForm(note.id, note.title, note.content);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-semibold cursor-pointer transition-colors';
    deleteBtn.title = 'Delete';
    deleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
    deleteBtn.onclick = () => deleteNote(note.id);

    btnGroup.appendChild(editBtn);
    btnGroup.appendChild(deleteBtn);

    actionsDiv.appendChild(noteBadge);
    actionsDiv.appendChild(btnGroup);

    card.appendChild(canopyDiv);
    card.appendChild(contentWrapper);
    card.appendChild(actionsDiv);

    notesDiv.appendChild(card);
  });
}

function filterNotes() {
  const q = document.getElementById('searchFilter').value.toLowerCase().trim();
  if (!q) {
    renderNotesList(allNotesCache);
    return;
  }
  const filtered = allNotesCache.filter(n => 
    (n.title && n.title.toLowerCase().includes(q)) ||
    (n.content && n.content.toLowerCase().includes(q))
  );
  renderNotesList(filtered);
}

function createNote() {
  const titleInput = document.getElementById('title');
  const contentInput = document.getElementById('content');

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title || !content) return;

  const token = localStorage.getItem('access_token');
  if (!token) {
    showToast('Please sign in first', true);
    setTimeout(() => window.location.href = '/login', 1000);
    return;
  }

  triggerAirDropAnimation();

  fetch('/notes', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, content })
  })
  .then(res => {
    if (!res.ok) {
      return res.json().then(err => { throw new Error(err.error || 'Failed to create note'); });
    }
    return res.json();
  })
  .then(() => {
    titleInput.value = '';
    contentInput.value = '';
    showToast('Note submitted & air-dropped to vault!');
    getNotes();
  })
  .catch(err => {
    console.error(err);
    showToast(err.message || 'Failed to create note', true);
  });
}

function fillUpdateForm(id, title, content) {
  document.getElementById('updateId').value = id;
  document.getElementById('updateTitle').value = title;
  document.getElementById('updateContent').value = content;

  const editPanel = document.getElementById('editPanel');
  editPanel.classList.remove('hidden');
  editPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function cancelUpdate() {
  document.getElementById('editPanel').classList.add('hidden');
  document.getElementById('updateId').value = '';
  document.getElementById('updateTitle').value = '';
  document.getElementById('updateContent').value = '';
}

function updateNote() {
  const id = document.getElementById('updateId').value;
  const title = document.getElementById('updateTitle').value.trim();
  const content = document.getElementById('updateContent').value.trim();
  if (!id || !title || !content) return;

  fetch(`/notes/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, content })
  })
  .then(res => {
    if (!res.ok) {
      return res.json().then(err => { throw new Error(err.error || 'Failed to update note'); });
    }
    return res.json();
  })
  .then(() => {
    cancelUpdate();
    showToast('Note updated successfully!');
    getNotes();
  })
  .catch(err => {
    console.error(err);
    showToast(err.message || 'Failed to update note', true);
  });
}

function deleteNote(id) {
  if (!confirm('Are you sure you want to delete this note?')) return;

  fetch(`/notes/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
  .then(res => {
    if (!res.ok) {
      return res.json().then(err => { throw new Error(err.error || 'Failed to delete note'); });
    }
    return res.json();
  })
  .then(() => {
    showToast('Note deleted');
    getNotes();
  })
  .catch(err => {
    console.error(err);
    showToast(err.message || 'Failed to delete note', true);
  });
}

window.addEventListener('DOMContentLoaded', getNotes);
