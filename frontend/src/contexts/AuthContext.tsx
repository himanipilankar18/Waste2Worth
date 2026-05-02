import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/services/api';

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

  // Load user on mount (optional: you can add a /me endpoint to verify session)
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setIsLoading(false);
          return;
        }
        
        // Check if it's admin token
        try {
          const decoded = JSON.parse(atob(token));
          if (decoded.role === 'admin' && decoded.email === 'admin@gmail.com') {
            setUser({
              id: 'admin',
              name: 'Admin',
              email: 'admin@gmail.com',
              role: 'admin',
              isVerified: true
            });
            setIsLoading(false);
            return;
          }
        } catch {
          // Not admin token, continue with regular check
        }
        
        const res = await api.get('/auth/me');
        if (res.data?.user) setUser(res.data.user);
      } catch {
        setUser(null);
        localStorage.removeItem("token");
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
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

      const res = await api.post('/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (!res.data || !res.data.user) {
        throw new Error('Invalid response from server');
      }

      // Store token if provided
      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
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
      // Handle admin login
      if (email === 'admin@gmail.com' && password === 'adminpass') {
        const res = await api.post('/auth/login', { email, password });
        if (res.data && res.data.user && res.data.token) {
          localStorage.setItem("token", res.data.token);
          localStorage.setItem("user", JSON.stringify(res.data.user));
          setUser(res.data.user);
          setIsLoading(false);
          return;
        }
      }

      const res = await api.post('/auth/login', { email, password });

      if (!res.data || !res.data.user) {
        throw new Error('Invalid response from server');
      }

      const user = res.data.user;

      if (role && user.role !== role) {
        throw new Error(`User role mismatch: expected ${role}, got ${user.role}`);
      }

      // Store token in localStorage
      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(user));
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
      await api.post('/auth/logout', {});
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
