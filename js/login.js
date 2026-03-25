// ─────────────────────────────────────────────
//  login.js — Spring Boot API
//  POST /api/auth/login
// ─────────────────────────────────────────────

async function loginUser() {
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const errorMsg   = document.getElementById('error-msg');
  const successMsg = document.getElementById('success-msg');
  const btn = document.getElementById('login-btn');

  errorMsg.style.display   = 'none';
  successMsg.style.display = 'none';

  if (!email || !password) {
    errorMsg.textContent = 'Please fill in all fields.';
    errorMsg.style.display = 'block';
    return;
  }

  btn.textContent = 'Logging in...';
  btn.disabled = true;

  try {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    // res.data = { token, name, email, role, status, userId }
    const user = res.data;
    saveToken(user.token);
    saveUser(user);

    successMsg.textContent = 'Login successful! Redirecting...';
    successMsg.style.display = 'block';

    setTimeout(() => {
      window.location.href = user.role === 'ADMIN' ? 'admin-panel.html' : 'voter-dashboard.html';
    }, 1000);

  } catch (err) {
    let msg = err.message || 'Login failed. Please try again.';
    if (msg.toLowerCase().includes('bad credentials') || msg.toLowerCase().includes('invalid'))
      msg = 'Wrong email or password.';
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
    btn.textContent = 'Login';
    btn.disabled = false;
  }
}

document.addEventListener('keypress', (e) => { if (e.key === 'Enter') loginUser(); });
window.loginUser = loginUser;
