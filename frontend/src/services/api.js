const BASE = import.meta.env.VITE_API_URL || '';

export function saveSession(token, user) {
  localStorage.setItem('sd_token', token);
  localStorage.setItem('sd_user', JSON.stringify(user));
}

export function getToken() {
  return localStorage.getItem('sd_token');
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('sd_user'));
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem('sd_token');
  localStorage.removeItem('sd_user');
}

export function errMsg(err) {
  return err?.message || 'Something went wrong. Please try again.';
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/api/auth/me'),
  changePassword: (body) => request('/api/auth/change-password', { method: 'PUT', body: JSON.stringify(body) }),
  forgotPassword: (body) => request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  resetPassword: (body) => request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  sendVerification: () => request('/api/auth/send-verification', { method: 'POST', body: JSON.stringify({}) }),
  verifyEmail: (token) => request('/api/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
  listDocuments: () => request('/api/documents'),
  getStats: () => request('/api/documents/stats'),
  getDocument: (id) => request(`/api/documents/${id}`),
  deleteDocument: (id) => request(`/api/documents/${id}`, { method: 'DELETE' }),
  uploadDocument: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/api/documents/upload', { method: 'POST', body: form });
  },
  chat: (id, question) => request(`/api/documents/${id}/chat`, { method: 'POST', body: JSON.stringify({ question }) }),
  generate: (id, kind) => request(`/api/documents/${id}/generate/${kind}`, { method: 'POST', body: JSON.stringify({}) }),
};
