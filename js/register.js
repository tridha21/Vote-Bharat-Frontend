// ─────────────────────────────────────────────
//  register.js — Spring Boot API
//  POST /api/auth/send-otp   (Step 1)
//  POST /api/auth/verify-otp (Step 2)
// ─────────────────────────────────────────────

let otpExpiry      = null;
let timerInterval  = null;
let pendingUserData = null;

// ── STEP 1: Validate details & send OTP via API ──
window.sendOTP = async function () {
  const name     = document.getElementById('name').value.trim();
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const aadhaar  = document.getElementById('aadhaar').value.trim();
  const btn      = document.getElementById('send-otp-btn');

  hideMessages();

  if (!name || !email || !password || !aadhaar) { showError('Please fill in all fields.'); return; }
  if (password.length < 6)                       { showError('Password must be at least 6 characters.'); return; }
  if (!/^\d{12}$/.test(aadhaar))                 { showError('Aadhaar number must be exactly 12 digits.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('Please enter a valid email address.'); return; }

  btn.textContent = 'Checking details...';
  btn.disabled = true;

  try {
    // API validates Aadhaar in DB, checks for duplicate email, sends OTP via Spring Mail
    const res = await apiFetch('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, aadhaarNumber: aadhaar })
    });

    // res.data = { state, district, emailAvailable }
    const info = res.data;
    document.getElementById('detected-state').textContent    = info.state    || '—';
    document.getElementById('detected-district').textContent = info.district || '—';
    document.getElementById('aadhaar-info').style.display    = 'block';

    pendingUserData = { email };

    // OTP expires in 5 minutes (matches server otp.expiry-minutes=5)
    otpExpiry = Date.now() + 5 * 60 * 1000;

    // Switch to OTP step
    document.getElementById('step-register').style.display = 'none';
    document.getElementById('step-otp').style.display      = 'block';
    document.getElementById('otp-email-display').textContent = email;
    hideMessages();

    startTimer();

  } catch (err) {
    showError(err.message || 'Failed to send OTP. Please try again.');
    btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP to Email';
    btn.disabled = false;
  }
};

// ── STEP 2: Verify OTP — API checks & creates account ──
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

  btn.textContent = 'Verifying...';
  btn.disabled = true;
  clearInterval(timerInterval);

  try {
    const res = await apiFetch('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email: pendingUserData.email, otp })
    });

    // res.data = AuthResponse { token, name, email, role, status, userId }
    const user = res.data;
    saveToken(user.token);
    saveUser(user);

    document.getElementById('success-msg').innerHTML =
      '<i class="fa-solid fa-circle-check"></i> Account created! Redirecting to login...';
    document.getElementById('success-msg').style.display = 'block';
    setTimeout(() => { window.location.href = 'login.html'; }, 2000);

  } catch (err) {
    showError(err.message || 'OTP verification failed. Please try again.');
    btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Verify & Create Account';
    btn.disabled = false;
  }
};

// ── Resend OTP — calls send-otp again ──
window.resendOTP = async function () {
  const btn = document.getElementById('resend-btn');
  btn.textContent = 'Sending...';
  btn.disabled = true;

  try {
    // Re-use the same send-otp endpoint — server regenerates & resends OTP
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
window.goBack = function () {
  clearInterval(timerInterval);
  document.getElementById('step-otp').style.display      = 'none';
  document.getElementById('step-register').style.display = 'block';
  hideMessages();
  const btn = document.getElementById('send-otp-btn');
  btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP to Email';
  btn.disabled = false;
};

function showError(msg) {
  const el = document.getElementById('error-msg');
  if (!el) return;
  el.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + msg;
  el.style.display = 'block';
}

function hideMessages() {
  ['error-msg', 'success-msg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

// Only allow digits
document.getElementById('aadhaar').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '');
});
document.addEventListener('DOMContentLoaded', () => {
  const otpEl = document.getElementById('otp-input');
  if (otpEl) otpEl.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '');
  });
});
