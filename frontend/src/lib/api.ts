const API_BASE_URL = '/api';

/**
 * Helper function to make API requests (auth is carried via the HttpOnly `admin_token` cookie).
 */
export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    credentials: 'same-origin',
    ...options,
    headers,
  });

  const data = await response.json();

  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('admin_user');
  }

  return {
    status: response.status,
    ok: response.ok,
    data,
  };
}
