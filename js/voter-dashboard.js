// ─────────────────────────────────────────────
//  voter-dashboard.js — Spring Boot API
//  GET  /api/elections
//  GET  /api/elections/{id}
//  POST /api/votes
// ─────────────────────────────────────────────

let currentUser          = null;
let selectedCandidateId  = null;
let currentElectionId    = null;

// ── Auth guard on page load ──
document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  currentUser = getUser();

  // Redirect admin away
  if (currentUser.role === 'ADMIN') { window.location.href = 'admin-panel.html'; return; }

  document.getElementById('user-name').textContent = ' ' + currentUser.name;

  // Check voter approval status
  if (currentUser.status === 'PENDING') {
    document.getElementById('pending-banner').style.display = 'flex';
    document.getElementById('loading').style.display = 'none';
    return;
  }
  if (currentUser.status === 'REJECTED') {
    document.getElementById('loading').innerHTML =
      '<i class="fa-solid fa-circle-xmark"></i> Your account has been rejected by admin. Please contact support.';
    return;
  }

  loadElections();
});

// ── Load elections from API ──
async function loadElections() {
  const loadingEl = document.getElementById('loading');
  const noEl      = document.getElementById('no-elections');
  const listEl    = document.getElementById('elections-list');

  try {
    const res = await apiFetch('/elections');
    // res.data = ElectionResponse[] with hasVoted, candidates, status
    const elections = res.data || [];

    loadingEl.style.display = 'none';

    if (elections.length === 0) { noEl.style.display = 'block'; return; }

    listEl.innerHTML = '';
    const activeElections = elections.filter(e => e.status === 'ACTIVE');
    if (activeElections.length === 0) { noEl.style.display = 'block'; return; }

    activeElections.forEach(election => {
      const hasVoted  = election.hasVoted;
      const isActive  = election.status === 'ACTIVE';
      const card      = document.createElement('div');
      card.className  = 'election-card';
      card.innerHTML  = `
        <div class="election-card-header">
          <span class="election-badge ${hasVoted ? 'badge-voted' : 'badge-active'}">
            ${hasVoted
              ? '<i class="fa-solid fa-circle-check"></i> Voted'
              : '<i class="fa-solid fa-circle fa-xs" style="color:#10b981"></i> Active'}
          </span>
        </div>
        <h3>${election.title}</h3>
        <p class="election-desc">${election.description || 'Cast your vote for this election.'}</p>
        <div class="election-meta">
          ${election.type === 'state'
            ? `<i class="fa-solid fa-map-location-dot"></i> <strong>${election.state}</strong> State Election &nbsp;|&nbsp;`
            : '<i class="fa-solid fa-flag"></i> <strong>National Election</strong> &nbsp;|&nbsp;'}
          <i class="fa-regular fa-clock"></i> Ends: ${new Date(election.endTime).toLocaleString()}
        </div>
        ${hasVoted
          ? `<button class="btn btn-outline btn-full" onclick="window.location.href='results.html'">View Results</button>`
          : `<button class="btn btn-primary btn-full" onclick="openVoteModal(${election.id}, '${election.title.replace(/'/g,"\\'")}')">
               <i class="fa-solid fa-vote-yea"></i> Vote Now
             </button>`}
      `;
      listEl.appendChild(card);
    });

  } catch (err) {
    if (err.message.toLowerCase().includes('401') || err.message.toLowerCase().includes('unauthorized')) {
      logoutUser(); return;
    }
    loadingEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Error: ' + err.message;
  }
}

// ── Open vote modal — fetch candidates from election detail ──
window.openVoteModal = async function (electionId, title) {
  currentElectionId   = electionId;
  selectedCandidateId = null;

  document.getElementById('modal-election-title').textContent = title;
  document.getElementById('vote-error').style.display         = 'none';
  document.getElementById('vote-modal').style.display         = 'flex';

  const candidatesList = document.getElementById('candidates-list');
  candidatesList.innerHTML = '<p>Loading candidates...</p>';

  try {
    const res        = await apiFetch(`/elections/${electionId}`);
    const election   = res.data;
    const candidates = election.candidates || [];

    candidatesList.innerHTML = '';

    if (candidates.length === 0) {
      candidatesList.innerHTML = '<p style="color:var(--text-muted)">No candidates yet.</p>';
      return;
    }

    candidates.forEach(c => {
      const div       = document.createElement('div');
      div.className   = 'candidate-option';
      div.id          = 'candidate-' + c.id;
      div.innerHTML   = `
        <div class="candidate-avatar" id="avatar-${c.id}">
          ${c.symbolImage
            ? `<img src="${c.symbolImage}" style="width:100%;height:100%;object-fit:contain;border-radius:50%;" />`
            : c.name.charAt(0).toUpperCase()}
        </div>
        <div class="candidate-info"><strong>${c.name}</strong><span>${c.party || 'Independent'}</span></div>
        <div class="candidate-radio" id="radio-${c.id}"></div>`;
      div.onclick     = () => selectCandidate(c.id);
      candidatesList.appendChild(div);
    });

  } catch (err) {
    candidatesList.innerHTML = '<p style="color:var(--danger)">Failed to load candidates.</p>';
  }
};

window.selectCandidate = function (id) {
  document.querySelectorAll('.candidate-option').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('[id^="radio-"]').forEach(el => el.textContent = '');
  document.getElementById('candidate-' + id).classList.add('selected');
  selectedCandidateId = id;
};

// ── Submit vote ──
window.submitVote = async function () {
  const errorEl = document.getElementById('vote-error');

  if (!selectedCandidateId) {
    errorEl.textContent = 'Please select a candidate.';
    errorEl.style.display = 'block';
    return;
  }

  const btn = document.getElementById('vote-btn');
  btn.textContent = 'Submitting...';
  btn.disabled    = true;

  try {
    await apiFetch('/votes', {
      method: 'POST',
      body: JSON.stringify({
        electionId:  currentElectionId,
        candidateId: selectedCandidateId
      })
    });

    closeModal();
    alert('Vote submitted! Thank you for voting.');
    loadElections();

  } catch (err) {
    errorEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + (err.message || 'Vote failed.');
    errorEl.style.display = 'block';
    btn.innerHTML = '<i class="fa-solid fa-check-to-slot"></i> Submit Vote';
    btn.disabled  = false;
  }
};

window.closeModal = () => { document.getElementById('vote-modal').style.display = 'none'; };
