/**
 * Thin fetch wrapper around the API.
 * - Sends the in-memory access token as a Bearer header.
 * - Sends cookies (refresh token lives in an HttpOnly cookie).
 * - On a 401, transparently tries /auth/refresh once, then retries.
 */
const BASE = '/api';

let accessToken = null;
let onAuthLost = null;

export function setAccessToken(token) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}
export function setAuthLostHandler(fn) {
  onAuthLost = fn;
}

async function raw(path, { method = 'GET', body, headers = {}, _retry = false } = {}) {
  const res = await fetch(BASE + path, {
    method,
    credentials: 'include',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !_retry && path !== '/auth/refresh' && path !== '/auth/login') {
    const refreshed = await tryRefresh();
    if (refreshed) return raw(path, { method, body, headers, _retry: true });
    onAuthLost?.();
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }
  return data;
}

async function tryRefresh() {
  try {
    const res = await fetch(BASE + '/auth/refresh', { method: 'POST', credentials: 'include' });
    if (!res.ok) return false;
    const data = await res.json();
    accessToken = data.accessToken;
    return true;
  } catch {
    return false;
  }
}

export const api = {
  get: (path, opts) => raw(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => raw(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => raw(path, { ...opts, method: 'PUT', body }),
  patch: (path, body, opts) => raw(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => raw(path, { ...opts, method: 'DELETE' }),
};
