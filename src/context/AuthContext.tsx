import { createContext, useContext, useState, type ReactNode } from 'react';
import { apiClient, setTokens } from '../api/client';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: 'CUSTOMER' | 'ADMIN';
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, fullName: string, password: string, phoneNumber?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('electro_user');
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });

  async function login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    setTokens(data.accessToken, data.refreshToken);
    localStorage.setItem('electro_user', JSON.stringify(data.user));
    setUser(data.user);
  }

  async function register(email: string, fullName: string, password: string, phoneNumber?: string) {
    const { data } = await apiClient.post('/auth/register', { email, fullName, password, phoneNumber });
    setTokens(data.accessToken, data.refreshToken);
    localStorage.setItem('electro_user', JSON.stringify(data.user));
    setUser(data.user);
  }

  async function logout() {
    const refreshToken = localStorage.getItem('electro_refresh_token');
    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } finally {
      setTokens(null, null);
      localStorage.removeItem('electro_user');
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
