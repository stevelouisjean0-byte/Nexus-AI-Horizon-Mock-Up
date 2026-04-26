import storage from './storage';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

export const getAuthHeaders = async () => {
  const token = await storage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

export const api = {
  get: async (endpoint: string) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}${endpoint}`, { headers });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || 'Request failed');
    }
    return response.json();
  },
  
  post: async (endpoint: string, data?: any) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || 'Request failed');
    }
    return response.json();
  },
  
  put: async (endpoint: string, data?: any) => {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || 'Request failed');
    }
    return response.json();
  },
};

export const seedPassages = async () => {
  try {
    const response = await fetch(`${API_URL}/api/seed-passages`, { method: 'POST' });
    return response.json();
  } catch (error) {
    console.error('Failed to seed passages:', error);
  }
};
