import axios from 'axios';
import { handleMockRequest } from './demoAdapter';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('passhub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Unified response error interceptor with graceful Cloud Preview / Offline Fallback
api.interceptors.response.use(
  (response) => {
    // If the server returned an HTML page (like Vercel SPA index.html fallback for missing API),
    // intercept and return mock data instead of breaking!
    if (typeof response.data === 'string' && response.data.trim().toLowerCase().startsWith('<!doctype html')) {
      const mockResult = handleMockRequest(response.config);
      return {
        ...response,
        data: mockResult,
      };
    }
    return response;
  },
  (error) => {
    // If the backend is not reachable (404, 405, 502, Network Error, or HTML error):
    const isNetworkOrNotFound =
      !error.response ||
      error.response.status === 404 ||
      error.response.status === 405 ||
      error.response.status === 502 ||
      error.code === 'ERR_NETWORK' ||
      (typeof error.response?.data === 'string' && error.response.data.includes('<!doctype html'));

    if (isNetworkOrNotFound && error.config) {
      const mockResult = handleMockRequest(error.config);
      if (mockResult) {
        return Promise.resolve({
          data: mockResult,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: error.config,
        });
      }
    }

    if (error.response && error.response.status === 401) {
      // Clear token if expired
      const isAuthEndpoint = error.config.url.includes('/auth/login') || error.config.url.includes('/auth/register');
      if (!isAuthEndpoint) {
        localStorage.removeItem('passhub_token');
        localStorage.removeItem('passhub_user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
