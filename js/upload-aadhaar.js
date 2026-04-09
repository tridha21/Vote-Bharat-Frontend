// ─────────────────────────────────────────────
//  upload-aadhaar.js — VoteBharat Admin
//  POST /api/admin/aadhaar/upload
//  GET  /api/admin/aadhaar/stats
//
//  CSV columns (in order):
//   1. aadhaar_number  — 12 digits
//   2. state           — e.g. "Odisha"
//   3. district        — Parliamentary Constituency name
//   4. block           — Assembly Constituency name
//   5. date_of_birth   — YYYY-MM-DD
// ─────────────────────────────────────────────

let parsedRows = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  const user = getUser();
  if (!user || user.role !== 'ADMIN') { window.location.href = 'voter-dashboard.html'; return; }
  loadStats();
});

// ── Parse & Preview CSV ──────────────────────────────────────────────────────
window.previewCSV = function (event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.name.endsWith('.csv')) {
    showError('upload-error', 'Please upload a .csv file only.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const text  = e.target.result;
    const lines = text.trim().split('\n').filter(l => l.trim());
    parsedRows  = [];
    let errors  = 0, valid = 0;

    const tbody = document.getElementById('preview-tbody');
    tbody.innerHTML = '';

    // Auto-detect header row
    const firstLine = lines[0].toLowerCase();
    const startIdx  = (firstLine.includes('aadhaar') || firstLine.includes('state')) ? 1 : 0;

    lines.slice(startIdx).forEach((line, i) => {
      const cols = line.split(',').map(c => c.trim().replace(/"/g, ''));
      const [aadhaar, state, district, block, dob] = cols;

      let rowStatus = '<i class="fa-solid fa-circle-check" style="color:var(--success)"></i> Valid';
      let rowClass  = '';
      let isValid   = true;
      let reason    = '';

      if (!aadhaar || !/^\d{12}$/.test(aadhaar)) {
        reason = 'Invalid Aadhaar (must be 12 digits)';
        isValid = false;
      } else if (!state || state.trim() === '') {
        reason = 'Missing state';
        isValid = false;
      } else if (!district || district.trim() === '') {
        reason = 'Missing district';
        isValid = false;
      } else if (!block || block.trim() === '') {
        reason = 'Missing block';
        isValid = false;
      } else if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob.trim())) {
        reason = 'Invalid date_of_birth (use YYYY-MM-DD)';
        isValid = false;
      }

      if (!isValid) {
        rowStatus = `<i class="fa-solid fa-circle-xmark" style="color:var(--danger)"></i> ${reason}`;
        rowClass  = 'row-error';
        errors++;
      } else {
        valid++;
        parsedRows.push({
          aadhaarNumber: aadhaar,
          state:         state.trim(),
          district:      district.trim(),
          block:         block.trim(),
          dateOfBirth:   dob.trim()
        });
      }

      // Show up to 20 rows in preview
      if (i < 20) {
        const tr = document.createElement('tr');
        tr.className = rowClass;
        tr.innerHTML = `
          <td>${startIdx + i + 1}</td>
          <td><code>${aadhaar || '-'}</code></td>
          <td>${state    || '-'}</td>
          <td>${district || '-'}</td>
          <td>${block    || '-'}</td>
          <td>${dob      || '-'}</td>
          <td>${rowStatus}</td>`;
        tbody.appendChild(tr);
      }
    });

    const total    = lines.length - startIdx;
    const moreNote = total > 20 ? `, showing first 20 of ${total}` : '';
    document.getElementById('preview-count').textContent =
      `(${valid} valid, ${errors} errors${moreNote})`;

    document.getElementById('validation-summary').innerHTML =
      `<span style="color:var(--success)"><i class="fa-solid fa-circle-check"></i> ${valid} valid records ready to upload</span>
       ${errors > 0
         ? `&nbsp;&nbsp;<span style="color:var(--danger)"><i class="fa-solid fa-circle-xmark"></i> ${errors} invalid rows — will be skipped</span>`
         : ''}`;

    document.getElementById('preview-section').style.display = 'block';
    document.getElementById('upload-error').style.display    = 'none';
    document.getElementById('upload-btn').innerHTML =
      `<i class="fa-solid fa-cloud-arrow-up"></i> Upload ${valid} Records to Database`;
  };
  reader.readAsText(file);
};

// ── Upload to API ────────────────────────────────────────────────────────────
window.uploadToDB = async function () {
  if (parsedRows.length === 0) {
    showError('upload-error', 'No valid records to upload. Fix your CSV and try again.');
    return;
  }

  const btn = document.getElementById('upload-btn');
  btn.disabled  = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';

  try {
    // API accepts { records: [{ aadhaarNumber, state, district, block, dateOfBirth }] }
    const res = await apiFetch('/admin/aadhaar/upload', {
      method: 'POST',
      body: JSON.stringify({ records: parsedRows })
    });

    const d = res.data;
    document.getElementById('upload-success').innerHTML =
      `<i class="fa-solid fa-circle-check"></i> Uploaded <strong>${d.inserted}</strong> records successfully.
       ${d.skipped > 0 ? `(${d.skipped} skipped — duplicates or invalid)` : ''}`;
    document.getElementById('upload-success').style.display = 'block';
    document.getElementById('upload-error').style.display   = 'none';
    loadStats();

  } catch (err) {
    showError('upload-error', 'Upload failed: ' + err.message);
  }

  btn.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> Upload ${parsedRows.length} Records to Database`;
  btn.disabled  = false;
};

// ── Load Aadhaar stats ───────────────────────────────────────────────────────
window.loadStats = async function () {
  try {
    const res  = await apiFetch('/admin/aadhaar/stats');
    const data = res.data;
    document.getElementById('total-aadhaar').textContent  = data.total     ?? 0;
    document.getElementById('used-aadhaar').textContent   = data.used      ?? 0;
    document.getElementById('unused-aadhaar').textContent = data.available ?? 0;
  } catch (e) {
    document.getElementById('total-aadhaar').textContent = 'Error';
  }
};

// ── Download sample CSV ──────────────────────────────────────────────────────
window.downloadSample = function () {
  const csv = [
    'aadhaar_number,state,district,block,date_of_birth',
    '123456789012,Odisha,Khurda,Bhubaneswar,2000-05-15',
    '234567890123,Odisha,Cuttack,Cuttack,1998-11-20',
    '345678901234,Odisha,Puri,Puri,1995-03-08',
    '456789012345,Maharashtra,Pune,Haveli,2001-07-22',
    '567890123456,Maharashtra,Mumbai,Andheri,1990-12-01'
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = 'sample_aadhaar.csv';
  a.click();
};

// ── Helper ───────────────────────────────────────────────────────────────────
function showError(id, msg) {
  const el = document.getElementById(id);
  el.innerHTML     = '<i class="fa-solid fa-circle-xmark"></i> ' + msg;
  el.style.display = 'block';
}
