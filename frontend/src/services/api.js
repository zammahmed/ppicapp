import { useToastStore } from '../stores/toasts';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

function csrfToken() {
  return document.cookie.split('; ').find((row) => row.startsWith('ppic_csrf='))?.split('=')[1];
}

export async function apiFetch(path, options = {}) {
  const { notify = true, ...requestOptions } = options;
  const headers = { ...(requestOptions.headers || {}) };
  if (!(requestOptions.body instanceof FormData) && requestOptions.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes((requestOptions.method || 'GET').toUpperCase()) && csrfToken()) {
    headers['X-CSRF-Token'] = csrfToken();
  }
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      credentials: 'include',
      headers,
    });
  } catch {
    const error = { status: 0, message: 'Unable to reach the server. Please try again.', errors: [] };
    if (notify) useToastStore().error(error.message);
    throw error;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = { status: response.status, message: data?.message || 'Request failed', errors: data?.errors || [] };
    const initialSessionCheck = path === '/api/auth/me' && response.status === 401;
    if (notify && !initialSessionCheck) useToastStore().error(error.message);
    throw error;
  }
  return data;
}
