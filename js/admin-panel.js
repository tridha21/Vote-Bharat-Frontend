// ─────────────────────────────────────────────
//  admin-panel.js — Spring Boot API
//  GET  /api/admin/stats
//  GET  /api/admin/elections
//  POST /api/admin/elections
//  DEL  /api/admin/elections/{id}
//  POST /api/admin/candidates
// ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  const user = getUser();
  if (!user || user.role !== 'ADMIN') { window.location.href = 'voter-dashboard.html'; return; }

  loadStats();
  loadElections();
  loadPendingVoters();
  loadAllVoters();
});

// ── Dashboard stats ──
async function loadStats() {
  try {
    const res  = await apiFetch('/admin/stats');
    const data = res.data;
    document.getElementById('total-elections').textContent  = data.totalElections  ?? '-';
    document.getElementById('total-candidates').textContent = data.totalCandidates ?? '-';
    document.getElementById('total-votes').textContent      = data.totalVotes      ?? '-';
    document.getElementById('total-pending').textContent    = data.pendingApprovals ?? 0;
    const badge = document.getElementById('pending-count-badge');
    if ((data.pendingApprovals ?? 0) > 0) {
      badge.textContent = data.pendingApprovals + ' pending';
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  } catch (err) {
    console.error('Stats error:', err.message);
  }
}

// ── Load pending voters ──
async function loadPendingVoters() {
  try {
    const res   = await apiFetch('/admin/users/pending');
    const users = res.data || [];
    const container = document.getElementById('pending-voters-list');
    document.getElementById('loading-pending').style.display = 'none';

    if (users.length === 0) {
      container.innerHTML = '<div class="empty-approval"><i class="fa-solid fa-circle-check"></i> No pending approvals right now.</div>';
      return;
    }

    const table = document.createElement('table');
    table.className = 'admin-table';
    table.innerHTML = `
      <thead><tr><th>Name</th><th>Email</th><th>Aadhaar</th><th>State</th><th>District</th><th>Action</th></tr></thead>
      <tbody id="pending-tbody"></tbody>`;
    container.innerHTML = '';
    container.appendChild(table);

    users.forEach(u => {
      const tr = document.createElement('tr');
      tr.id = 'voter-row-' + u.id;
      tr.innerHTML = `
        <td><strong>${u.name}</strong></td>
        <td>${u.email}</td>
        <td><code>${u.aadhaarNumber}</code></td>
        <td>${u.state}</td>
        <td>${u.district}</td>
        <td>
          <button onclick="approveVoter(${u.id})" class="btn-approve"><i class="fa-solid fa-circle-check"></i> Approve</button>
          <button onclick="rejectVoter(${u.id})" class="btn-reject"><i class="fa-solid fa-circle-xmark"></i> Reject</button>
        </td>`;
      table.querySelector('tbody').appendChild(tr);
    });
  } catch (err) {
    console.error('Pending voters error:', err.message);
  }
}

window.approveVoter = async function(userId) {
  if (!confirm('Approve this voter?')) return;
  try {
    await apiFetch(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'APPROVED' })
    });
    document.getElementById('voter-row-' + userId)?.remove();
    loadStats();
    alert('Voter approved! They can now cast their vote.');
  } catch (err) {
    alert('Error: ' + err.message);
  }
};

window.rejectVoter = async function(userId) {
  if (!confirm('Reject this voter?')) return;
  try {
    await apiFetch(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'REJECTED' })
    });
    document.getElementById('voter-row-' + userId)?.remove();
    loadStats();
    alert('Voter rejected.');
  } catch (err) {
    alert('Error: ' + err.message);
  }
};

// ── Load elections into table + candidate dropdown ──
async function loadElections() {
  try {
    const res       = await apiFetch('/admin/elections');
    const elections = res.data || [];
    const tbody     = document.getElementById('elections-tbody');
    const select    = document.getElementById('candidate-election');

    tbody.innerHTML  = '';
    select.innerHTML = '<option value="">-- Select an Election --</option>';

    document.getElementById('loading-elections').style.display = 'none';
    document.getElementById('elections-table').style.display   = 'table';

    if (elections.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No elections yet.</td></tr>';
      return;
    }

    elections.forEach(e => {
      let status = e.status || 'UPCOMING';
      const statusClass = status === 'ACTIVE' ? 'badge-active' : status === 'ENDED' ? 'badge-ended' : 'badge-upcoming';
      const typeLabel   = e.type === 'state'
        ? `<i class="fa-solid fa-map-location-dot"></i> ${e.state}`
        : '<i class="fa-solid fa-flag"></i> National';

      const candidateCount = (e.candidates || []).length;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${e.title}</strong></td>
        <td>${typeLabel}</td>
        <td>${new Date(e.startTime).toLocaleString()}</td>
        <td>${new Date(e.endTime).toLocaleString()}</td>
        <td><span class="election-badge ${statusClass}">${status}</span></td>
        <td>${candidateCount}</td>`;
      tbody.appendChild(tr);

      const opt = document.createElement('option');
      opt.value = e.id;
      opt.textContent = e.title;
      select.appendChild(opt);
    });

  } catch (err) {
    console.error('Elections load error:', err.message);
  }
}

// ── Toggle state select for state elections ──
window.toggleStateSelect = function () {
  const type = document.getElementById('election-type').value;
  const show = type === 'state';
  document.getElementById('state-select-group').style.display    = show ? 'block' : 'none';
  document.getElementById('district-select-group').style.display = show ? 'block' : 'none';
};

// ── Create election ──
window.createElection = async function () {
  const title = document.getElementById('election-title').value.trim();
  const desc  = document.getElementById('election-desc')?.value.trim() || '';
  const start = document.getElementById('start-time').value;
  const end   = document.getElementById('end-time').value;
  const type  = document.getElementById('election-type').value;
  const state = type === 'state' ? document.getElementById('election-state').value : null;
  const err   = document.getElementById('election-error');
  const suc   = document.getElementById('election-success');
  const btn   = document.getElementById('create-election-btn');

  err.style.display = 'none';
  suc.style.display = 'none';

  if (!title || !start || !end) { err.textContent = 'Fill in all required fields.'; err.style.display = 'block'; return; }
  if (start >= end)             { err.textContent = 'End time must be after start time.'; err.style.display = 'block'; return; }
  if (type === 'state' && !state) { err.textContent = 'Please select a state.'; err.style.display = 'block'; return; }

  btn.textContent = 'Creating...';
  btn.disabled    = true;

  try {
    await apiFetch('/admin/elections', {
      method: 'POST',
      body: JSON.stringify({
        title,
        description: desc,
        startTime: start + ':00', // append seconds for LocalDateTime format
        endTime:   end   + ':00',
        type,
        state: state || 'all'
      })
    });

    suc.innerHTML = '<i class="fa-solid fa-circle-check"></i> Election created!';
    suc.style.display = 'block';
    document.getElementById('election-title').value = '';
    const descEl = document.getElementById('election-desc');
    if (descEl) descEl.value = '';
    document.getElementById('start-time').value     = '';
    document.getElementById('end-time').value       = '';
    loadStats();
    loadElections();

  } catch (e) {
    err.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + e.message;
    err.style.display = 'block';
  }

  btn.textContent = 'Create Election';
  btn.disabled    = false;
};

// ── Party symbol preview ──
window.previewSymbol = function(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const preview = document.getElementById('symbol-preview');
    const placeholder = document.getElementById('symbol-placeholder');
    preview.src = e.target.result;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
};

// ── Add candidate ──
window.addCandidate = async function () {
  const electionId = document.getElementById('candidate-election').value;
  const name       = document.getElementById('candidate-name').value.trim();
  const party      = document.getElementById('candidate-party').value.trim();
  const symbolSrc  = document.getElementById('symbol-preview').src;
  const symbolImage = (symbolSrc && document.getElementById('symbol-preview').style.display !== 'none')
    ? symbolSrc : null;
  const err        = document.getElementById('candidate-error');
  const suc        = document.getElementById('candidate-success');
  const btn        = document.getElementById('add-candidate-btn');

  err.style.display = 'none';
  suc.style.display = 'none';

  if (!electionId || !name) {
    err.textContent = 'Select an election and enter candidate name.';
    err.style.display = 'block';
    return;
  }

  btn.textContent = 'Adding...';
  btn.disabled    = true;

  try {
    await apiFetch('/admin/candidates', {
      method: 'POST',
      body: JSON.stringify({
        electionId: parseInt(electionId),
        name,
        party: party || 'Independent',
        symbolImage
      })
    });

    suc.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${name} added as candidate!`;
    suc.style.display = 'block';
    document.getElementById('candidate-name').value  = '';
    document.getElementById('candidate-party').value = '';
    // reset symbol
    document.getElementById('symbol-preview').src = '';
    document.getElementById('symbol-preview').style.display = 'none';
    document.getElementById('symbol-placeholder').style.display = 'inline';
    document.getElementById('symbol-file').value = '';
    loadStats();
    loadElections();

  } catch (e) {
    err.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + e.message;
    err.style.display = 'block';
  }

  btn.textContent = 'Add Candidate';
  btn.disabled    = false;
};

// ── All voters table ──
let allVotersData = [];

async function loadAllVoters() {
  try {
    const res = await apiFetch('/admin/users');
    allVotersData = (res.data || []).filter(u => u.role !== 'ADMIN');
    document.getElementById('loading-voters').style.display = 'none';
    renderVotersTable(allVotersData);
  } catch (err) {
    console.error('Load voters error:', err.message);
  }
}

function renderVotersTable(voters) {
  const container = document.getElementById('all-voters-list');
  if (voters.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted)">No voters found.</p>';
    return;
  }
  const table = document.createElement('table');
  table.className = 'admin-table';
  table.id = 'voters-table';
  table.innerHTML = `
    <thead><tr><th>Name</th><th>Email</th><th>State</th><th>District</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody></tbody>`;
  const tbody = table.querySelector('tbody');
  voters.forEach(u => {
    const statusColor = u.status === 'APPROVED' ? '#10b981' : u.status === 'REJECTED' ? '#ef4444' : '#f59e0b';
    const tr = document.createElement('tr');
    tr.id = 'all-voter-row-' + u.id;
    tr.innerHTML = `
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td>${u.state || '-'}</td>
      <td>${u.district || '-'}</td>
      <td><span style="color:${statusColor};font-weight:600;">${u.status}</span></td>
      <td>
        <button onclick="openEditModal(${u.id},'${u.name.replace(/'/g,"\\'")}','${u.state||''}','${u.district||''}')" class="btn-edit">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button onclick="deleteVoter(${u.id},'${u.name.replace(/'/g,"\\'")}' )" class="btn-delete">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>`;
    tbody.appendChild(tr);
  });
  container.innerHTML = '';
  container.appendChild(table);
}

window.filterVoters = function() {
  const q = document.getElementById('voter-search').value.toLowerCase();
  const filtered = allVotersData.filter(u =>
    u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  );
  renderVotersTable(filtered);
};

// ── Edit voter modal ──
window.openEditModal = function(id, name, state, district) {
  document.getElementById('edit-voter-id').value  = id;
  document.getElementById('edit-name').value      = name;
  document.getElementById('edit-state').value     = state;
  document.getElementById('edit-district').value  = district;
  document.getElementById('edit-error').style.display = 'none';
  document.getElementById('edit-voter-modal').style.display = 'flex';
};

window.closeEditModal = function() {
  document.getElementById('edit-voter-modal').style.display = 'none';
};

window.saveVoterEdit = async function() {
  const id       = document.getElementById('edit-voter-id').value;
  const name     = document.getElementById('edit-name').value.trim();
  const state    = document.getElementById('edit-state').value.trim();
  const district = document.getElementById('edit-district').value.trim();
  const errEl    = document.getElementById('edit-error');
  const btn      = document.getElementById('save-edit-btn');

  if (!name) { errEl.textContent = 'Name cannot be empty.'; errEl.style.display = 'block'; return; }

  btn.textContent = 'Saving...';
  btn.disabled    = true;

  try {
    await apiFetch(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, state, district })
    });
    closeEditModal();
    loadAllVoters();
    alert('Voter details updated successfully!');
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = 'block';
  }

  btn.textContent = 'Save Changes';
  btn.disabled    = false;
};

// ── Delete voter ──
window.deleteVoter = async function(userId, name) {
  if (!confirm(`Delete voter "${name}"?\n\nThis will permanently remove their account and cannot be undone.`)) return;
  try {
    await apiFetch(`/admin/users/${userId}`, { method: 'DELETE' });
    document.getElementById('all-voter-row-' + userId)?.remove();
    allVotersData = allVotersData.filter(u => u.id !== userId);
    loadStats();
    alert(`Voter "${name}" has been deleted.`);
  } catch (err) {
    alert('Error: ' + err.message);
  }
};
