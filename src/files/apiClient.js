/**
 * Lightweight REST API helper for PrepOS endpoints.
 * Throws on non-OK HTTP status so callers can fall back to localStorage/offline mode.
 */
export async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!response.ok) {
    throw new Error(`API ${response.status} (${url})`);
  }

  return response.json();
}
