import { create } from 'zustand';
import storage from '../utils/storage';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  profile?: {
    grade_level?: number;
    age?: number;
    reading_level?: string;
    learning_goals?: string[];
  };
  created_at: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateProfile: (profile: any) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }
      
      const data = await response.json();
      await storage.setItem('token', data.access_token);
      await storage.setItem('user', JSON.stringify(data.user));
      
      set({ user: data.user, token: data.access_token, isAuthenticated: true });
    } catch (error: any) {
      throw error;
    }
  },

  register: async (email: string, password: string, name: string, role: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }
      
      const data = await response.json();
      await storage.setItem('token', data.access_token);
      await storage.setItem('user', JSON.stringify(data.user));
      
      set({ user: data.user, token: data.access_token, isAuthenticated: true });
    } catch (error: any) {
      throw error;
    }
  },

  logout: async () => {
    await storage.removeItem('token');
    await storage.removeItem('user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const token = await storage.getItem('token');
      const userStr = await storage.getItem('user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  updateProfile: async (profile: any) => {
    const { token, user } = get();
    if (!token) throw new Error('Not authenticated');
    
    const response = await fetch(`${API_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(profile),
    });
    
    if (!response.ok) throw new Error('Failed to update profile');
    
    const updatedUser = { ...user!, profile };
    await storage.setItem('user', JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },
}));
