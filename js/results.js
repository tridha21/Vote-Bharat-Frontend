// ─────────────────────────────────────────────
//  results.js — Spring Boot API
//  GET /api/elections  (includes candidates + vote counts)
// ─────────────────────────────────────────────

const COLORS = ['#6366f1','#f59e0b','#10b981','#ef4444','#3b82f6','#8b5cf6','#ec4899','#14b8a6'];

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  loadResults();
});

async function loadResults() {
  const loadingEl   = document.getElementById('loading');
  const noEl        = document.getElementById('no-results');
  const container   = document.getElementById('results-container');

  try {
    const res       = await apiFetch('/elections');
    const elections = res.data || [];

    loadingEl.style.display = 'none';

    if (elections.length === 0) { noEl.style.display = 'block'; return; }

    for (const election of elections) {
      // Fetch full election detail with candidates + vote counts
      const detail     = (await apiFetch(`/elections/${election.id}`)).data;
      const candidates = detail.candidates || [];
      if (candidates.length === 0) continue;

      const totalVotes = candidates.reduce((sum, c) => sum + (c.voteCount || 0), 0);
      const winner     = candidates.reduce((a, b) => (a.voteCount || 0) > (b.voteCount || 0) ? a : b);

      const status = detail.status || 'UPCOMING';
      let statusBadge = '<span class="election-badge badge-upcoming"><i class="fa-regular fa-clock"></i> Upcoming</span>';
      if (status === 'ACTIVE') statusBadge = '<span class="election-badge badge-active"><i class="fa-solid fa-circle fa-xs" style="color:#10b981"></i> Live</span>';
      if (status === 'ENDED')  statusBadge = '<span class="election-badge badge-ended"><i class="fa-solid fa-flag-checkered"></i> Final</span>';

      const section = document.createElement('div');
      section.className = 'result-section';
      section.innerHTML = `
        <div class="result-header">
          <div>
            <h2>${detail.title} ${statusBadge}</h2>
            <p class="election-meta">Total Votes: <strong>${totalVotes}</strong></p>
          </div>
          ${totalVotes > 0 ? `<div class="winner-badge"><i class="fa-solid fa-trophy"></i> Leading: ${winner.name}</div>` : ''}
        </div>
        <div class="result-body">
          <div class="result-bars">
            ${candidates.map((c, i) => {
              const pct = totalVotes > 0 ? Math.round((c.voteCount || 0) / totalVotes * 100) : 0;
              return `<div class="result-bar-row">
                <div class="result-bar-label">
                  <span class="result-dot" style="background:${COLORS[i % COLORS.length]}"></span>
                  <strong>${c.name}</strong>
                  <span class="result-party">${c.party || 'Independent'}</span>
                </div>
                <div class="result-bar-track">
                  <div class="result-bar-fill" style="width:${pct}%;background:${COLORS[i % COLORS.length]}"></div>
                </div>
                <span class="result-pct">${c.voteCount || 0} votes (${pct}%)</span>
              </div>`;
            }).join('')}
          </div>
          <div class="result-chart"><canvas id="chart-${election.id}"></canvas></div>
        </div>`;
      container.appendChild(section);

      new Chart(document.getElementById(`chart-${election.id}`).getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: candidates.map(c => c.name),
          datasets: [{
            data: candidates.map(c => c.voteCount || 0),
            backgroundColor: candidates.map((_, i) => COLORS[i % COLORS.length]),
            borderWidth: 2,
            borderColor: '#0f0f1a'
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'bottom', labels: { color: '#ccc', font: { family: 'DM Sans', size: 12 } } }
          }
        }
      });
    }

    if (container.children.length === 0) noEl.style.display = 'block';

  } catch (err) {
    loadingEl.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Error: ' + err.message;
  }
}
