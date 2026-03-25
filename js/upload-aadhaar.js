// ─────────────────────────────────────────────
//  upload-aadhaar.js — Spring Boot API
//  POST /api/admin/aadhaar/upload
//  GET  /api/admin/aadhaar/stats
// ─────────────────────────────────────────────

let parsedRows = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  const user = getUser();
  if (!user || user.role !== 'ADMIN') { window.location.href = 'voter-dashboard.html'; return; }
  loadStats();
});

// ── Parse & Preview CSV ──
window.previewCSV = function (event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.name.endsWith('.csv')) { showError('upload-error', 'Please upload a .csv file only.'); return; }

  const reader = new FileReader();
  reader.onload = function (e) {
    const text  = e.target.result;
    const lines = text.trim().split('\n').filter(l => l.trim());
    parsedRows  = [];
    let errors  = 0, valid = 0;

    const tbody   = document.getElementById('preview-tbody');
    tbody.innerHTML = '';

    const startIdx = lines[0].toLowerCase().includes('aadhaar') ? 1 : 0;

    lines.slice(startIdx).forEach((line, i) => {
      const cols = line.split(',').map(c => c.trim().replace(/"/g, ''));
      const [aadhaar, state, district] = cols;

      let rowStatus = '<i class="fa-solid fa-circle-check"></i> Valid';
      let rowClass  = '';
      let isValid   = true;

      if (!aadhaar || !/^\d{12}$/.test(aadhaar)) {
        rowStatus = '<i class="fa-solid fa-circle-xmark"></i> Invalid Aadhaar'; rowClass = 'row-error'; isValid = false; errors++;
      } else if (!state || !district) {
        rowStatus = '<i class="fa-solid fa-circle-xmark"></i> Missing State/District'; rowClass = 'row-error'; isValid = false; errors++;
      } else {
        valid++;
        parsedRows.push({ aadhaarNumber: aadhaar, state, district });
      }

      if (i < 20) {
        const tr = document.createElement('tr');
        tr.className  = rowClass;
        tr.innerHTML  = `<td>${startIdx + i + 1}</td><td>${aadhaar || '-'}</td><td>${state || '-'}</td><td>${district || '-'}</td><td>${rowStatus}</td>`;
        tbody.appendChild(tr);
      }
    });

    document.getElementById('preview-count').textContent =
      `(${valid} valid, ${errors} errors${lines.length - startIdx > 20 ? ', showing first 20' : ''})`;

    document.getElementById('validation-summary').innerHTML =
      `<span style="color:var(--success)"><i class="fa-solid fa-circle-check"></i> ${valid} valid records</span>
       ${errors > 0 ? `&nbsp;&nbsp;<span style="color:var(--danger)"><i class="fa-solid fa-circle-xmark"></i> ${errors} invalid rows (will be skipped)</span>` : ''}`;

    document.getElementById('preview-section').style.display = 'block';
    document.getElementById('upload-error').style.display    = 'none';
    document.getElementById('upload-btn').textContent        = `Upload ${valid} Records to Database`;
  };
  reader.readAsText(file);
};

// ── Upload to API ──
window.uploadToDB = async function () {
  if (parsedRows.length === 0) { showError('upload-error', 'No valid records to upload.'); return; }

  const btn  = document.getElementById('upload-btn');
  btn.disabled    = true;
  btn.textContent = 'Uploading...';

  try {
    // API accepts { records: [{ aadhaarNumber, state, district }] }
    const res = await apiFetch('/admin/aadhaar/upload', {
      method: 'POST',
      body: JSON.stringify({ records: parsedRows })
    });

    // res.data = { inserted, skipped, total }
    const d = res.data;
    document.getElementById('upload-success').innerHTML =
      `<i class="fa-solid fa-circle-check"></i> Uploaded ${d.inserted} records. (${d.skipped} skipped as duplicates)`;
    document.getElementById('upload-success').style.display = 'block';
    document.getElementById('upload-error').style.display   = 'none';
    loadStats();

  } catch (err) {
    showError('upload-error', 'Upload failed: ' + err.message);
  }

  btn.textContent = `Upload ${parsedRows.length} Records to Database`;
  btn.disabled    = false;
};

// ── Load Aadhaar stats ──
window.loadStats = async function () {
  try {
    const res  = await apiFetch('/admin/aadhaar/stats');
    const data = res.data; // { total, used, available }
    document.getElementById('total-aadhaar').textContent  = data.total     ?? 0;
    document.getElementById('used-aadhaar').textContent   = data.used      ?? 0;
    document.getElementById('unused-aadhaar').textContent = data.available ?? 0;
  } catch (e) {
    document.getElementById('total-aadhaar').textContent = 'Error';
  }
};

// ── Download sample CSV ──
window.downloadSample = function () {
  const csv = `aadhaar,state,district
123456789012,Odisha,Khurda
234567890123,Odisha,Cuttack
345678901234,Odisha,Puri
456789012345,Maharashtra,Pune
567890123456,Maharashtra,Mumbai`;
  const blob = new Blob([csv], { type: 'text/csv' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = 'sample_aadhaar.csv';
  a.click();
};

function showError(id, msg) {
  const el = document.getElementById(id);
  el.innerHTML     = '<i class="fa-solid fa-circle-xmark"></i> ' + msg;
  el.style.display = 'block';
}
