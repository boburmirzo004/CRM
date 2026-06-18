import axios from 'axios';

// Development: Vite proxy /api → http://localhost:8000/api (CORS yo'q)
// Production: VITE_API_URL env variable orqali real API URLni bering
const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Endpoints that must NEVER carry an Authorization header.
// Login/refresh/signup are AllowAny, but a stale/expired token in localStorage
// would be validated by SimpleJWT first and fail with 401 before the view runs.
const AUTH_ENDPOINTS = ['/auth/login/', '/auth/refresh/', '/auth/signup/'];

// Interceptor to add token to requests
api.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isAuthEndpoint = AUTH_ENDPOINTS.some((path) => url.includes(path));

    if (isAuthEndpoint) {
      // Strip any leftover token so a stale credential can't cause a 401.
      delete config.headers.Authorization;
      return config;
    }

    const token = localStorage.getItem('admin_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle responses and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('admin_refresh_token');
        if (refreshToken) {
          const res = await axios.post(`${BASE_URL}/auth/refresh/`, {
            refresh: refreshToken,
          });
          const newAccess = res.data.access;
          localStorage.setItem('admin_access_token', newAccess);
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return api(originalRequest);
        }
      } catch (err) {
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
