import axios from 'axios';

const API_BASE = '/api';

const axiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept request to add token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('apex_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept response to catch 401 unauth
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('apex_token');
      localStorage.removeItem('apex_admin');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    const message = error.response?.data?.message || error.message || 'Network error occurred';
    return Promise.reject(new Error(message));
  }
);

export const request = {
  // Consolidated Dashboard Summary
  dashboardSummary: () => axiosInstance.get('/dashboard/summary'),

  // Idurar Compatible entity summary
  summary: ({ entity }) => axiosInstance.get(`/${entity}/summary`),

  // Generic List with query params
  list: ({ entity, options = {} }) => axiosInstance.get(`/${entity}/list`, { params: options }),

  // List all without pagination
  listAll: ({ entity }) => axiosInstance.get(`/${entity}/listAll`),

  // Read single record
  read: ({ entity, id }) => axiosInstance.get(`/${entity}/read/${id}`),

  // Create record
  create: ({ entity, jsonData }) => axiosInstance.post(`/${entity}/create`, jsonData),

  // Update record
  update: ({ entity, id, jsonData }) => axiosInstance.patch(`/${entity}/update/${id}`, jsonData),

  // Delete record
  delete: ({ entity, id }) => axiosInstance.delete(`/${entity}/delete/${id}`),

  // 1-Click Convert Quote to Invoice
  convert: ({ id }) => axiosInstance.get(`/quote/convert/${id}`),

  // Send Invoice / Quote Mail
  mail: ({ entity, jsonData }) => axiosInstance.post(`/${entity}/mail`, jsonData),

  // Settings
  listSettings: () => axiosInstance.get('/setting/listAll'),
  updateSettings: (settingsObj) => axiosInstance.patch('/setting/updateManySetting', settingsObj),

  // Auth
  login: (credentials) => axiosInstance.post('/login', credentials),
  logout: () => axiosInstance.post('/logout'),
  current: () => axiosInstance.get('/current'),
  updateProfile: (profileData) => axiosInstance.patch('/profile', profileData),
  updatePassword: (passData) => axiosInstance.patch('/password', passData),
};

export default axiosInstance;

