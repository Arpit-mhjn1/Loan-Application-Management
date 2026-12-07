import { API_BASE_URL } from './finance.js';

/** Reads parsed session object from localStorage safely. */
export function getStoredSession(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function fetchUserApplications(userId) {
  const res = await fetch(`${API_BASE_URL}/api/loans/user/${userId}`);
  if (!res.ok) throw new Error('Failed to load applicant loans.');
  return res.json();
}

export async function submitLoanApplication(payload) {
  const res = await fetch(`${API_BASE_URL}/api/loans/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Submission rejected by server.');
  return data;
}

export async function fetchAllApplications() {
  const res = await fetch(`${API_BASE_URL}/api/loans/admin/all`);
  if (!res.ok) throw new Error('Failed to load underwriting queue.');
  return res.json();
}

export async function reviewLoanApplication(appId, status, comments) {
  const res = await fetch(`${API_BASE_URL}/api/loans/admin/review/${appId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, comments }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Could not update application #${appId}.`);
  return data;
}
