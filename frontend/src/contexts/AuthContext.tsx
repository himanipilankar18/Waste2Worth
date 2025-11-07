import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

export type UserRole = 'donor' | 'ngo' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  verificationDoc?: File;
  phone?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

  // Load user on mount (optional: you can add a /me endpoint to verify session)
  useEffect(() => {
  const fetchUser = async () => {
  try {
    const res = await axios.get(`${API_URL}/auth/me`, {
      withCredentials: true,        // ✅ Add this
    });
    if (res.data?.user) setUser(res.data.user);
  } catch {
    setUser(null);
  } finally {
    setIsLoading(false);
  }
};

  }, []);

  // Register
  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('email', data.email);
      formData.append('password', data.password);
      formData.append('role', data.role);
      if (data.phone) formData.append('phone', data.phone);
      if (data.verificationDoc) formData.append('verificationDoc', data.verificationDoc);

      const res = await axios.post(`${API_URL}/auth/register`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true, // ✅ send cookie
      });

      if (!res.data || !res.data.user) {
        throw new Error('Invalid response from server');
      }

      setUser(res.data.user);
    } catch (err: any) {
      console.error('Registration error:', err);
      throw new Error(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Login
  const login = async (email: string, password: string, role?: UserRole) => {
    setIsLoading(true);
    try {
      const res = await axios.post(
        `${API_URL}/auth/login`,
        { email, password },
        { withCredentials: true } // ✅ send cookie
      );

      if (!res.data || !res.data.user) {
        throw new Error('Invalid response from server');
      }

      const user = res.data.user;

      if (role && user.role !== role) {
        throw new Error(`User role mismatch: expected ${role}, got ${user.role}`);
      }

      setUser(user);
    } catch (err: any) {
      console.error('Login error:', err);
      throw new Error(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
