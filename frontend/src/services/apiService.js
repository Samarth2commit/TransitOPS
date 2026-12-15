import { auth } from './firebase';

const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(endpoint, body, user = auth.currentUser) {
  if (!user) throw new Error('Please sign in again.');
  const token = await user.getIdToken();
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(35000)
  });
  const result = await response.json().catch(() => null);
  if (!result || !response.ok) throw new Error(result?.error || 'Cannot reach the TransitOPS API. Check your connection.');
  return result;
}

export const apiService = {
  session: user => request('/session', undefined, user),
  read: () => request('/fleet'),
  update: (action, data, revision) => request('/fleet', { action, data, revision })
};
