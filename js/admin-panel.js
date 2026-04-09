// ─────────────────────────────────────────────────────────────────────────────
//  admin-panel.js — VoteBharat Admin Panel
//  Spring Boot API base: http://localhost:8080/api
//  India Hierarchy API:  http://localhost:8084/api (for location dropdowns)
// ─────────────────────────────────────────────────────────────────────────────

let _statesCache = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  const user = getUser();
  if (!user || user.role !== 'ADMIN') {
    window.location.href = 'voter-dashboard.html';
    return;
  }

  loadStats();
  loadElections();
  loadAllVoters();
  await populateStateDropdowns();
});

// ── Populate state dropdowns from India Hierarchy service ─────────────────────
async function populateStateDropdowns() {
  try {
    _statesCache = await locationFetch('/states');
    ['#election-state', '#edit-state'].forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.innerHTML = '<option value="">-- Select State --</option>';
      _statesCache.forEach(s => {
        const opt = document.createElement('option');
        opt.value        = s.id;
        opt.dataset.name = s.name;
        opt.textContent  = s.name;
        el.appendChild(opt);
      });
    });
  } catch (err) {
    console.warn('India Hierarchy service unavailable — location dropdowns will be limited:', err.message);
  }
}

function getSelectedText(selectEl) {
  const opt = selectEl.options[selectEl.selectedIndex];
  return opt ? (opt.dataset.name || opt.textContent) : '';
}

// ── Dashboard stats ───────────────────────────────────────────────────────────
async function loadStats() {
  try {
    const res  = await apiFetch('/admin/stats');
    const data = res.data;
    document.getElementById('total-elections').textContent  = data.totalElections  ?? '-';
    document.getElementById('total-candidates').textContent = data.totalCandidates ?? '-';
    document.getElementById('total-votes').textContent      = data.totalVotes      ?? '-';
    document.getElementById('total-users').textContent      = data.totalUsers      ?? '-';
  } catch (err) {
    console.error('Stats error:', err.message);
  }
}

// ── Load elections into table + candidate dropdown ────────────────────────────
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
      tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-muted)">No elections yet.</td></tr>';
      return;
    }

    elections.forEach(e => {
      const status      = e.status || 'UPCOMING';
      const statusClass = status === 'ACTIVE' ? 'badge-active' : status === 'ENDED' ? 'badge-ended' : 'badge-upcoming';
      const candidateCount = (e.candidates || []).length;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${e.title}</strong></td>
        <td>${e.level || e.type || '-'}</td>
        <td>${e.state    || '-'}</td>
        <td>${e.district || '-'}</td>
        <td>${e.block    || '-'}</td>
        <td>${new Date(e.startTime).toLocaleString()}</td>
        <td>${new Date(e.endTime).toLocaleString()}</td>
        <td><span class="election-badge ${statusClass}">${status}</span></td>
        <td>${candidateCount}</td>
        <td>
          <button onclick="deleteElection(${e.id}, '${e.title.replace(/'/g, "\\'")}')"
                  class="btn-delete" title="Delete election and all its data">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </td>`;
      tbody.appendChild(tr);

      const opt = document.createElement('option');
      opt.value       = e.id;
      opt.textContent = e.title;
      select.appendChild(opt);
    });

  } catch (err) {
    console.error('Elections load error:', err.message);
  }
}

// ── Delete election ───────────────────────────────────────────────────────────
window.deleteElection = async function (id, title) {
  if (!confirm(
    `Delete election "${title}"?\n\n` +
    `This will permanently remove the election, all its candidates, and all votes cast. ` +
    `This cannot be undone.`
  )) return;

  try {
    await apiFetch(`/admin/elections/${id}`, { method: 'DELETE' });
    loadStats();
    loadElections();
    alert(`Election "${title}" has been deleted.`);
  } catch (err) {
    alert('Error deleting election: ' + err.message);
  }
};

// ── Toggle district/block selects ────────────────────────────────────────────
window.toggleDistrictBlockSelect = function () {
  const level         = document.getElementById('election-level').value;
  const stateId       = document.getElementById('election-state').value;
  const districtGroup = document.getElementById('district-select-group');
  const blockGroup    = document.getElementById('block-select-group');

  if (level === 'MP' && stateId) {
    districtGroup.style.display = 'block';
    blockGroup.style.display    = 'none';
  } else if (level === 'MLA' && stateId) {
    districtGroup.style.display = 'block';
    blockGroup.style.display    = 'block';
  } else {
    districtGroup.style.display = 'none';
    blockGroup.style.display    = 'none';
  }
};

// ── Load districts for election form ─────────────────────────────────────────
window.loadDistricts = async function () {
  const stateId        = document.getElementById('election-state').value;
  const districtSelect = document.getElementById('election-district');
  const blockSelect    = document.getElementById('election-block');

  districtSelect.innerHTML = '<option value="">-- Select District (PC) --</option>';
  blockSelect.innerHTML    = '<option value="">-- Select Block (AC) --</option>';

  toggleDistrictBlockSelect();
  if (!stateId) return;

  try {
    const pcs = await locationFetch(`/states/${stateId}/pcs`);
    pcs.forEach(pc => {
      const opt = document.createElement('option');
      opt.value        = pc.id;
      opt.dataset.name = pc.name;
      opt.textContent  = pc.name;
      districtSelect.appendChild(opt);
    });
  } catch (err) {
    console.error('Error loading districts:', err.message);
  }
};

// ── Load blocks for election form ─────────────────────────────────────────────
window.loadBlocks = async function () {
  const level          = document.getElementById('election-level').value;
  const districtSelect = document.getElementById('election-district');
  const blockSelect    = document.getElementById('election-block');
  const pcId           = districtSelect.value;

  blockSelect.innerHTML = '<option value="">-- Select Block (AC) --</option>';
  if (!pcId || level !== 'MLA') return;

  try {
    const acs = await locationFetch(`/pcs/${pcId}/acs`);
    acs.forEach(ac => {
      const opt = document.createElement('option');
      opt.value        = ac.id;
      opt.dataset.name = ac.name;
      opt.textContent  = ac.name;
      blockSelect.appendChild(opt);
    });
  } catch (err) {
    console.error('Error loading blocks:', err.message);
  }
};

// ── Create election ───────────────────────────────────────────────────────────
window.createElection = async function () {
  const title          = document.getElementById('election-title').value.trim();
  const start          = document.getElementById('start-time').value;
  const end            = document.getElementById('end-time').value;
  const stateSelect    = document.getElementById('election-state');
  const districtSelect = document.getElementById('election-district');
  const blockSelect    = document.getElementById('election-block');
  const level          = document.getElementById('election-level').value;

  const stateName    = getSelectedText(stateSelect);
  const districtName = getSelectedText(districtSelect);
  const blockName    = getSelectedText(blockSelect);

  const err = document.getElementById('election-error');
  const suc = document.getElementById('election-success');
  const btn = document.getElementById('create-election-btn');

  err.style.display = 'none';
  suc.style.display = 'none';

  if (!title || !start || !end || !stateSelect.value || !level) {
    err.textContent = 'Please fill in all required fields.';
    err.style.display = 'block';
    return;
  }
  if (start >= end) {
    err.textContent = 'End time must be after start time.';
    err.style.display = 'block';
    return;
  }
  if (level === 'MP' && !districtSelect.value) {
    err.textContent = 'Please select a district for MP election.';
    err.style.display = 'block';
    return;
  }
  if (level === 'MLA' && (!districtSelect.value || !blockSelect.value)) {
    err.textContent = 'Please select a district and block for MLA election.';
    err.style.display = 'block';
    return;
  }

  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';
  btn.disabled  = true;

  try {
    await apiFetch('/admin/elections', {
      method: 'POST',
      body: JSON.stringify({
        title,
        startTime:  start + ':00',
        endTime:    end   + ':00',
        state:      stateName,
        level,
        district:   districtName || null,
        block:      blockName    || null
      })
    });

    suc.innerHTML     = '<i class="fa-solid fa-circle-check"></i> Election created successfully!';
    suc.style.display = 'block';

    // Reset form
    document.getElementById('election-title').value = '';
    document.getElementById('start-time').value     = '';
    document.getElementById('end-time').value        = '';
    stateSelect.value    = '';
    districtSelect.innerHTML = '<option value="">-- Select District (PC) --</option>';
    blockSelect.innerHTML    = '<option value="">-- Select Block (AC) --</option>';
    document.getElementById('election-level').value = '';
    toggleDistrictBlockSelect();

    loadStats();
    loadElections();

  } catch (e) {
    err.innerHTML     = '<i class="fa-solid fa-circle-xmark"></i> ' + e.message;
    err.style.display = 'block';
  }

  btn.innerHTML = '<i class="fa-solid fa-plus"></i> Create Election';
  btn.disabled  = false;
};

// ── Party symbol preview ──────────────────────────────────────────────────────
window.previewSymbol = function (event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const preview     = document.getElementById('symbol-preview');
    const placeholder = document.getElementById('symbol-placeholder');
    preview.src             = e.target.result;
    preview.style.display   = 'block';
    placeholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
};

// ── Add candidate ─────────────────────────────────────────────────────────────
window.addCandidate = async function () {
  const electionId  = document.getElementById('candidate-election').value;
  const name        = document.getElementById('candidate-name').value.trim();
  const party       = document.getElementById('candidate-party').value.trim();
  const symbolSrc   = document.getElementById('symbol-preview').src;
  const symbolImage = (symbolSrc && document.getElementById('symbol-preview').style.display !== 'none')
    ? symbolSrc : null;
  const err = document.getElementById('candidate-error');
  const suc = document.getElementById('candidate-success');
  const btn = document.getElementById('add-candidate-btn');

  err.style.display = 'none';
  suc.style.display = 'none';

  if (!electionId || !name) {
    err.textContent   = 'Select an election and enter candidate name.';
    err.style.display = 'block';
    return;
  }

  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Adding...';
  btn.disabled  = true;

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

    suc.innerHTML     = `<i class="fa-solid fa-circle-check"></i> ${name} added as candidate!`;
    suc.style.display = 'block';

    document.getElementById('candidate-name').value  = '';
    document.getElementById('candidate-party').value = '';
    document.getElementById('symbol-preview').src = '';
    document.getElementById('symbol-preview').style.display   = 'none';
    document.getElementById('symbol-placeholder').style.display = 'inline';
    document.getElementById('symbol-file').value = '';

    loadStats();
    loadElections();

  } catch (e) {
    err.innerHTML     = '<i class="fa-solid fa-circle-xmark"></i> ' + e.message;
    err.style.display = 'block';
  }

  btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Add Candidate';
  btn.disabled  = false;
};

// ── All voters table ──────────────────────────────────────────────────────────
// state, district, block now come directly from UserResponse (sourced from
// the Aadhaar record at registration time — no need for a separate lookup).
let allVotersData = [];

async function loadAllVoters() {
  try {
    const res     = await apiFetch('/admin/users');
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
    <thead>
      <tr>
        <th>Name</th>
        <th>Email</th>
        <th>Aadhaar</th>
        <th>State</th>
        <th>District (PC)</th>
        <th>Block (AC)</th>
        <th>DOB</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody></tbody>`;

  const tbody = table.querySelector('tbody');

  voters.forEach(u => {
    const statusColor = u.status === 'APPROVED' ? '#10b981'
                      : u.status === 'REJECTED'  ? '#ef4444'
                      : '#f59e0b';
    const tr = document.createElement('tr');
    tr.id = 'all-voter-row-' + u.id;
    tr.innerHTML = `
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td><code>${u.aadhaarNumber || '-'}</code></td>
      <td>${u.state    || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td>${u.district || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td>${u.block    || '<span style="color:var(--text-muted)">—</span>'}</td>
      <td>${u.dateOfBirth || '-'}</td>
      <td><span style="color:${statusColor};font-weight:600;">${u.status}</span></td>
      <td>
        <button onclick="openEditModal(${u.id},'${u.name.replace(/'/g,"\\'")}','${u.state||''}','${u.district||''}','${u.block||''}')"
                class="btn-edit">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        <button onclick="deleteVoter(${u.id},'${u.name.replace(/'/g,"\\'")}' )"
                class="btn-delete">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>`;
    tbody.appendChild(tr);
  });

  container.innerHTML = '';
  container.appendChild(table);
}

window.filterVoters = function () {
  const q        = document.getElementById('voter-search').value.toLowerCase();
  const filtered = allVotersData.filter(u =>
    u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  );
  renderVotersTable(filtered);
};

// ── Edit voter modal ──────────────────────────────────────────────────────────
window.openEditModal = async function (id, name, stateName, districtName, blockName) {
  document.getElementById('edit-voter-id').value = id;
  document.getElementById('edit-name').value     = name;
  document.getElementById('edit-error').style.display = 'none';

  const stateSelect    = document.getElementById('edit-state');
  const districtSelect = document.getElementById('edit-district');
  const blockSelect    = document.getElementById('edit-block');

  districtSelect.innerHTML = '<option value="">-- Select District (PC) --</option>';
  blockSelect.innerHTML    = '<option value="">-- Select Block (AC) --</option>';

  // Pre-select state
  let matchedStateId = null;
  Array.from(stateSelect.options).forEach(opt => {
    if (opt.dataset.name === stateName || opt.textContent === stateName) {
      stateSelect.value = opt.value;
      matchedStateId    = opt.value;
    }
  });

  if (matchedStateId) {
    try {
      const pcs = await locationFetch(`/states/${matchedStateId}/pcs`);
      let matchedPcId = null;
      pcs.forEach(pc => {
        const opt = document.createElement('option');
        opt.value        = pc.id;
        opt.dataset.name = pc.name;
        opt.textContent  = pc.name;
        if (pc.name === districtName) {
          opt.selected = true;
          matchedPcId  = pc.id;
        }
        districtSelect.appendChild(opt);
      });

      if (matchedPcId) {
        const acs = await locationFetch(`/pcs/${matchedPcId}/acs`);
        acs.forEach(ac => {
          const opt = document.createElement('option');
          opt.value        = ac.id;
          opt.dataset.name = ac.name;
          opt.textContent  = ac.name;
          if (ac.name === blockName) opt.selected = true;
          blockSelect.appendChild(opt);
        });
      }
    } catch (err) {
      console.error('Error pre-loading edit modal location:', err.message);
    }
  }

  document.getElementById('edit-voter-modal').style.display = 'flex';
};

// Cascade inside edit modal
window.editLoadDistricts = async function () {
  const stateId        = document.getElementById('edit-state').value;
  const districtSelect = document.getElementById('edit-district');
  const blockSelect    = document.getElementById('edit-block');

  districtSelect.innerHTML = '<option value="">-- Select District (PC) --</option>';
  blockSelect.innerHTML    = '<option value="">-- Select Block (AC) --</option>';

  if (!stateId) return;
  try {
    const pcs = await locationFetch(`/states/${stateId}/pcs`);
    pcs.forEach(pc => {
      const opt = document.createElement('option');
      opt.value        = pc.id;
      opt.dataset.name = pc.name;
      opt.textContent  = pc.name;
      districtSelect.appendChild(opt);
    });
  } catch (err) {
    console.error('Error loading edit districts:', err.message);
  }
};

window.editLoadBlocks = async function () {
  const pcId        = document.getElementById('edit-district').value;
  const blockSelect = document.getElementById('edit-block');

  blockSelect.innerHTML = '<option value="">-- Select Block (AC) --</option>';
  if (!pcId) return;

  try {
    const acs = await locationFetch(`/pcs/${pcId}/acs`);
    acs.forEach(ac => {
      const opt = document.createElement('option');
      opt.value        = ac.id;
      opt.dataset.name = ac.name;
      opt.textContent  = ac.name;
      blockSelect.appendChild(opt);
    });
  } catch (err) {
    console.error('Error loading edit blocks:', err.message);
  }
};

window.closeEditModal = function () {
  document.getElementById('edit-voter-modal').style.display = 'none';
};

window.saveVoterEdit = async function () {
  const id             = document.getElementById('edit-voter-id').value;
  const name           = document.getElementById('edit-name').value.trim();
  const stateSelect    = document.getElementById('edit-state');
  const districtSelect = document.getElementById('edit-district');
  const blockSelect    = document.getElementById('edit-block');

  const stateName    = getSelectedText(stateSelect);
  const districtName = getSelectedText(districtSelect);
  const blockName    = getSelectedText(blockSelect);

  const errEl = document.getElementById('edit-error');
  const btn   = document.getElementById('save-edit-btn');

  if (!name) {
    errEl.textContent   = 'Name cannot be empty.';
    errEl.style.display = 'block';
    return;
  }

  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
  btn.disabled  = true;

  try {
    await apiFetch(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name,
        state:    stateName    || null,
        district: districtName || null,
        block:    blockName    || null
      })
    });
    closeEditModal();
    loadAllVoters();
    alert('Voter details updated successfully!');
  } catch (err) {
    errEl.textContent   = err.message;
    errEl.style.display = 'block';
  }

  btn.innerHTML = 'Save Changes';
  btn.disabled  = false;
};

// ── Delete voter ──────────────────────────────────────────────────────────────
window.deleteVoter = async function (userId, name) {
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
