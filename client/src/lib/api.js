// helper to make api calls to the backend
// handles auth token automatically

const API_BASE = '/api';

async function apiFetch(path, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'something went wrong');
  }

  return data;
}

export const api = {
  // auth
  signup: (body) => apiFetch('/users/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => apiFetch('/users/login', { method: 'POST', body: JSON.stringify(body) }),
  getProfile: () => apiFetch('/users/profile'),

  // listings
  createListing: (body) => apiFetch('/listings', { method: 'POST', body: JSON.stringify(body) }),
  getMyListings: () => apiFetch('/listings/mine'),
  getListing: (id) => apiFetch(`/listings/${id}`),

  // discovery
  getNearby: (lat, lng, radius) => apiFetch(`/discover/nearby?latitude=${lat}&longitude=${lng}&radius=${radius || 5}`),
  search: (q) => apiFetch(`/discover/search?q=${q}`),
  getAllListings: (page) => apiFetch(`/discover/all?page=${page || 1}`),

  // reservations
  reserve: (body) => apiFetch('/reservations', { method: 'POST', body: JSON.stringify(body) }),
  getMyReservations: () => apiFetch('/reservations/mine'),
  cancelReservation: (id) => apiFetch(`/reservations/${id}/cancel`, { method: 'POST' }),
  scanQr: (qrToken) => apiFetch('/reservations/scan', { method: 'POST', body: JSON.stringify({ qrToken }) }),
  fulfillOrder: (id) => apiFetch(`/reservations/${id}/fulfill`, { method: 'POST' }),

  // payments
  getEarnings: () => apiFetch('/payments/earnings'),

  // notifications
  getNotifications: () => apiFetch('/notifications'),

  // dashboard
  getDashboardStats: () => apiFetch('/dashboard/stats'),
};
