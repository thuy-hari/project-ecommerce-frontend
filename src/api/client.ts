import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

// Default to relative '/api' so Vite proxies requests seamlessly both on localhost
// and when shared over a public tunnel URL.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

let accessToken: string | null = localStorage.getItem('electro_access_token');
let refreshToken: string | null = localStorage.getItem('electro_refresh_token');

export function setTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
  if (access) localStorage.setItem('electro_access_token', access);
  else localStorage.removeItem('electro_access_token');
  if (refresh) localStorage.setItem('electro_refresh_token', refresh);
  else localStorage.removeItem('electro_refresh_token');
}

export const apiClient = axios.create({
  baseURL: API_BASE,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

apiClient.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    const original = err.config as RetryConfig | undefined;
    if (
      err.response?.status === 401 &&
      original &&
      !original._retry &&
      refreshToken &&
      !original.url?.includes('/auth/')
    ) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
        setTokens(data.accessToken, data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(original);
      } catch {
        setTokens(null, null);
      }
    }
    return Promise.reject(err);
  }
);
