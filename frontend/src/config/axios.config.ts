import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { queryClient } from '../common/libs/react-query';
import { useAuthStore } from '../stores/auth.store';
import i18n from './i18n.config';

interface ReqWithRetry extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL,
  timeout: 10000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(config => {
  config.headers['Accept-Language'] = i18n.language || 'vi';
  return config;
});

let isRefreshing = false;
let pending: Array<() => void> = [];
const flushPending = () => {
  pending.forEach(fn => fn());
  pending = [];
};

api.interceptors.response.use(
  (res: AxiosResponse) => res,
  async (error: AxiosError) => {
    const cfg = (error.config || {}) as ReqWithRetry;
    const status = error.response?.status;
    const url = cfg?.url || '';

    console.group('[AXIOS ERROR]');
    console.log('METHOD:', cfg?.method);
    console.log('URL   :', url);
    console.log('STATUS:', status);
    console.log('DATA  :', error.response?.data);
    console.groupEnd();

    if (!cfg) return Promise.reject(error);

    const isAuthRoute = url.includes('/auth/login') || url.includes('/auth/refresh-token');

    if (status === 401 && !cfg._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pending.push(() => {
            api.request(cfg).then(resolve).catch(reject);
          });
        });
      }

      cfg._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh-token'); // cookie-based
        flushPending();
        queryClient.invalidateQueries();
        return api.request(cfg);
      } catch (e) {
        flushPending();
        const { setUser } = useAuthStore.getState();
        setUser(null);
        window.location.href = 'auth/login';
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
