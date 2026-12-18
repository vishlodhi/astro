import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every outgoing request when logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('astro_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const reportApi = {
  generate: (data) => api.post('/reports/generate', data),
  getAll: () => api.get('/reports'),
  getById: (id) => api.get(`/reports/${id}`),
  remove: (id) => api.delete(`/reports/${id}`),
};

export default api;
