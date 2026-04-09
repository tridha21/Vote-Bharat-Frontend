// ─────────────────────────────────────────────
//  register.js — Spring Boot API
//  Flow: 1. Details → 2. Verify OTP → Register
// ─────────────────────────────────────────────

let otpExpiry = null;
let timerInterval = null;
let pendingUserData = null;
let aadhaarVerified = null;

// ── STEP 1: Validate details & send OTP ──
window.sendOTP = async function () {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const aadhaar = document.getElementById('aadhaar').value.trim();
  const btn = document.getElementById('send-otp-btn');

  hideMessages();

  if (!name || !email || !password || !aadhaar) { showError('Please fill in all fields.'); return; }
  if (password.length < 6) { showError('Password must be at least 6 characters.'); return; }
  if (!/^\d{12}$/.test(aadhaar)) { showError('Aadhaar number must be exactly 12 digits.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('Please enter a valid email address.'); return; }

  if (!aadhaarVerified) {
    showError('Please wait for Aadhaar verification to complete.');
    return;
  }

  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending OTP...';
  btn.disabled = true;

  try {
    await apiFetch('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, aadhaarNumber: aadhaar })
    });

    pendingUserData = { name, email, password, aadhaarNumber: aadhaar };
    otpExpiry = Date.now() + 5 * 60 * 1000;

    document.getElementById('step-register').style.display = 'none';
    document.getElementById('step-otp').style.display = 'block';
    document.getElementById('otp-email-display').textContent = email;
    hideMessages();
    startTimer();

  } catch (err) {
    showError(err.message || 'Failed to send OTP. Please try again.');
    btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP to Email';
    btn.disabled = false;
  }
};

// ── On load: populate state dropdown from India Hierarchy ──
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const states = await locationFetch('/states');
    const stateSelect = document.getElementById('reg-state');
    states.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.dataset.name = s.name;
      opt.textContent = s.name;
      stateSelect.appendChild(opt);
    });
  } catch (err) {
    console.error('Could not load states:', err.message);
  }

  const otpEl = document.getElementById('otp-input');
  if (otpEl) otpEl.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '');
  });
});

window.regLoadDistricts = async function () {
  const stateSelect    = document.getElementById('reg-state');
  const districtSelect = document.getElementById('reg-district');
  const blockSelect    = document.getElementById('reg-block');
  const districtGroup  = document.getElementById('reg-district-group');
  const blockGroup     = document.getElementById('reg-block-group');
  const stateId = stateSelect.value;

  districtSelect.innerHTML = '<option value="">-- Select District (PC) --</option>';
  blockSelect.innerHTML    = '<option value="">-- Select Block (AC) --</option>';
  districtGroup.style.display = 'none';
  blockGroup.style.display    = 'none';

  if (!stateId) return;

  try {
    const pcs = await locationFetch(`/states/${stateId}/pcs`);
    pcs.forEach(pc => {
      const opt = document.createElement('option');
      opt.value = pc.id;
      opt.dataset.name = pc.name;
      opt.textContent = pc.name;
      districtSelect.appendChild(opt);
    });
    districtGroup.style.display = 'block';
  } catch (err) {
    console.error('Could not load districts:', err.message);
  }
};

function getSelectName(selectEl) {
  const opt = selectEl.options[selectEl.selectedIndex];
  return opt ? (opt.dataset.name || opt.textContent) : '';
}

// ── Auto-verify Aadhaar when 12th digit is entered ──
async function autoVerifyAadhaar() {
  const aadhaar = document.getElementById('aadhaar').value.trim();
  const infoBox = document.getElementById('aadhaar-info');

  if (!/^\d{12}$/.test(aadhaar)) return;

  infoBox.style.display = 'block';
  infoBox.innerHTML = `<span><i class="fa-solid fa-spinner fa-spin"></i> Verifying Aadhaar...</span>`;

  try {
    const res = await apiFetch('/auth/verify-aadhaar', {
      method: 'POST',
      body: JSON.stringify({ aadhaarNumber: aadhaar })
    });

    const info = res.data;
    aadhaarVerified = true;

    infoBox.innerHTML = `
      <span><i class="fa-solid fa-circle-check"></i> Aadhaar Verified</span>
    `;

  } catch (err) {
    aadhaarVerified = null;
    infoBox.innerHTML = `
      <span style="color:var(--danger)">
        <i class="fa-solid fa-circle-xmark"></i>
        ${err.message || 'Aadhaar not found in voter database'}
      </span>
    `;
  }
}

// ── STEP 2: Verify OTP ──
window.verifyOTP = async function () {
  const otp = document.getElementById('otp-input').value.trim();
  const btn = document.getElementById('verify-btn');

  hideMessages();

  if (!otp) { showError('Please enter the OTP.'); return; }

  if (Date.now() > otpExpiry) {
    showError('OTP has expired. Please request a new one.');
    document.getElementById('resend-btn').style.display = 'block';
    return;
  }

  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Verifying...';
  btn.disabled = true;
  clearInterval(timerInterval);

  try {
    await apiFetch('/auth/verify-otp-only', {
      method: 'POST',
      body: JSON.stringify({ email: pendingUserData.email, otp })
    });

    // After OTP verification, complete registration
    await registerAccount();

  } catch (err) {
    showError(err.message || 'OTP verification failed. Please try again.');
    btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Verify OTP';
    btn.disabled = false;
  }
};

window.goBack = function () {
  clearInterval(timerInterval);
  document.getElementById('step-otp').style.display = 'none';
  document.getElementById('step-register').style.display = 'block';
  hideMessages();
  const btn = document.getElementById('send-otp-btn');
  btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP to Email';
  btn.disabled = false;
};

// ── Register account after OTP verification ──
async function registerAccount() {
  const btn = document.getElementById('verify-btn');
  try {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(pendingUserData)
    });

    const user = res.data;
    saveToken(user.token);
    saveUser(user);

    showSuccess('Account created successfully! Redirecting to login...');
    setTimeout(() => { window.location.href = 'login.html'; }, 2000);

  } catch (err) {
    showError(err.message || 'Registration failed. Please try again.');
    btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Verify OTP';
    btn.disabled = false;
  }
}

// ── Resend OTP ──
window.resendOTP = async function () {
  const btn = document.getElementById('resend-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  try {
    await apiFetch('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify(pendingUserData)
    });
    otpExpiry = Date.now() + 5 * 60 * 1000;
    document.getElementById('success-msg').innerHTML =
      '<i class="fa-solid fa-circle-check"></i> New OTP sent to your email!';
    document.getElementById('success-msg').style.display = 'block';
    document.getElementById('error-msg').style.display = 'none';
    document.getElementById('otp-input').value = '';
    btn.style.display = 'none';
    startTimer();
  } catch (err) {
    showError('Failed to resend OTP. Try again.');
  }

  btn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Resend OTP';
  btn.disabled = false;
};

// ── Timer countdown ──
function startTimer() {
  clearInterval(timerInterval);
  document.getElementById('resend-btn').style.display = 'none';
  const timerEl = document.getElementById('timer');
  timerInterval = setInterval(() => {
    const remaining = otpExpiry - Date.now();
    if (remaining <= 0) {
      clearInterval(timerInterval);
      timerEl.textContent = 'Expired';
      timerEl.style.color = 'var(--danger)';
      document.getElementById('resend-btn').style.display = 'block';
      return;
    }
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
  }, 1000);
}

// ── Helpers ──
function showError(msg) {
  const el = document.getElementById('error-msg');
  if (!el) return;
  el.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + msg;
  el.style.display = 'block';
}

function showSuccess(msg) {
  const el = document.getElementById('success-msg');
  if (!el) return;
  el.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + msg;
  el.style.display = 'block';
}

function hideMessages() {
  ['error-msg', 'success-msg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

// ── Aadhaar: digits only + auto-verify on 12th digit ──
document.getElementById('aadhaar').addEventListener('input', async function () {
  this.value = this.value.replace(/\D/g, '');
  if (this.value.length === 12) {
    await autoVerifyAadhaar();
  } else {
    aadhaarVerified = null;
    document.getElementById('aadhaar-info').style.display = 'none';
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const otpEl = document.getElementById('otp-input');
  if (otpEl) otpEl.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '');
  });
});
