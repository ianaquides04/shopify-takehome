/* Where the Express server lives. Override with VITE_API_URL in a .env file
   (this is a public URL, never put secrets in VITE_ variables). */
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/* The one real endpoint that exists today: GET /api/db-health */
export async function fetchDbHealth(signal) {
  const response = await fetch(`${API_BASE}/api/db-health`, { signal });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Unable to connect to MySQL.');
  return data;
}
