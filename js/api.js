// ─────────────────────────────────────────────
//  VoteBharat — Shared API Utility
//  Base URL: http://localhost:8090/api
// ─────────────────────────────────────────────

const API_BASE = 'http://localhost:8080/api';
const LOCATION_BASE = 'http://localhost:8084/api';

/** Store JWT token */
function saveToken(token) { localStorage.setItem('vs_token', token); }
function getToken()       { return localStorage.getItem('vs_token'); }
function clearToken()     { localStorage.removeItem('vs_token'); localStorage.removeItem('vs_user'); }

/** Save logged-in user info */
function saveUser(user)   { localStorage.setItem('vs_user', JSON.stringify(user)); }
function getUser()        { const u = localStorage.getItem('vs_user'); return u ? JSON.parse(u) : null; }

/**
 * Core fetch wrapper — automatically attaches JWT header.
 * Returns parsed JSON on success, throws Error with message on failure.
 */
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(API_BASE + path, { ...options, headers });
  const json = await res.json().catch(() => ({}));

  if (!res.ok || json.success === false) {
    throw new Error(json.message || `HTTP ${res.status}`);
  }
  return json; // { success: true, data: ..., message: ... }

}

async function locationFetch(path) {
  const res = await fetch(LOCATION_BASE + path);
  if (!res.ok) throw new Error(`Location API error: HTTP ${res.status}`);
  return res.json();
}

/** Redirect to login if not authenticated */
function requireAuth() {
  if (!getToken()) { window.location.href = 'login.html'; return false; }
  return true;
}

/** Logout — clear storage and redirect */
function logoutUser() {
  clearToken();
  window.location.href = 'login.html';
}

window.logoutUser = logoutUser;
