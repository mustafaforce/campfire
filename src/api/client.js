// Lightweight fetch wrapper for the Campfire backend API.
// Reads JWT from localStorage and attaches Authorization: Bearer ... when present.
// Throws ApiError on non-2xx responses.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
const TOKEN_KEY = 'campfire-token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Core request helper.
 * @param {string} path - path relative to API_BASE (e.g. "/auth/me")
 * @param {{method?: string, body?: any, headers?: object, signal?: AbortSignal}} options
 */
export async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    throw new ApiError(`network error: ${err.message}`, 0, 'NETWORK');
  }

  // No content
  if (res.status === 204) return null;

  let payload;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await res.json();
    } catch {
      payload = null;
    }
  } else {
    payload = await res.text();
  }

  if (!res.ok) {
    const errInfo = payload?.error || {};
    const message = errInfo.message || res.statusText || 'request failed';
    const code = errInfo.code || `HTTP_${res.status}`;

    // Token rejected — clear and let caller handle
    if (res.status === 401) setToken(null);

    throw new ApiError(message, res.status, code);
  }

  return payload;
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  delete: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
};
