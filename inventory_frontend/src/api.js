import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper tool to decode user fields straight out of state crypto signatures
export const getUserFromToken = () => {
  const token = localStorage.getItem('jwt_access_token');
  if (!token) return { username: 'User', role: 'cashier' };
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const data = JSON.parse(jsonPayload);
    
    // Fallback detection using Django claims or standard username configs
    return {
      username: data.username || 'System User',
      role: data.role || (data.is_staff ? 'admin' : 'cashier'),
    };
  } catch (e) {
    return { username: 'System User', role: 'cashier' };
  }
};

export default API;
