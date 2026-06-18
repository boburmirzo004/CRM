import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const baseURL = import.meta.env.VITE_API_URL || '/api/v1/';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (value?: unknown) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Request interceptor: add Bearer token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Toast error handling
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      if (status === 400 && data) {
        if (typeof data === 'object' && data !== null) {
          // Flatten error messages if possible
          Object.values(data).forEach((value) => {
            if (Array.isArray(value)) {
              toast.error(value[0]); // First error message from the array
            } else if (typeof value === 'string') {
              toast.error(value);
            }
          });
        } else {
          toast.error("Ma'lumotlarni to'ldirishda xatolik mavjud");
        }
      } else if (status === 403) {
        toast.error("Bu amalni bajarish uchun ruxsatingiz yo'q");
      } else if (status === 404) {
        toast.error("Ma'lumot topilmadi");
      } else if (status >= 500) {
        toast.error("Server xatosi, qayta urining");
      }
    } else if (error.request) {
      toast.error("Server bilan bog'lanib bo'lmadi");
    } else {
      toast.error("Kutilmagan xatolik yuz berdi");
    }

    // Token refresh logic for 401
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      originalRequest.url !== 'auth/refresh/' &&
      originalRequest.url !== 'auth/login/'
    ) {
      if (isRefreshing) {
        // Wait for the refresh token to be fetched
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = 'Bearer ' + token;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
          throw new Error('Refresh token mavjud emas');
        }

        // Use global axios to avoid interceptor loops
        const { data } = await axios.post(`${baseURL}auth/refresh/`, {
          refresh: refreshToken,
        });

        const newAccessToken = data.access;
        // Optionally update refresh token if the server rotates it
        const newRefreshToken = data.refresh || refreshToken;

        // Update state in zustand store
        useAuthStore.setState({
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        });

        // Set the new token for the failed request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Process queue with the new token
        processQueue(null, newAccessToken);

        // Retry the original request
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        
        // Log out the user if refresh fails
        useAuthStore.getState().logout();
        
        // Redirect to login page
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
