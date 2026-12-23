import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : null);

export const api = axios.create({
  timeout: 30000,
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  if (!config.baseURL) throw new Error('VITE_API_URL ausente');
  if (window.location.protocol === 'https:' && new URL(config.baseURL, window.location.href).protocol !== 'https:') {
    throw new Error('API insegura');
  }
  const storedUserData = localStorage.getItem('devburger:userData');

  if (storedUserData) {
    let userData;

    try {
      userData = JSON.parse(storedUserData);
    } catch {
      localStorage.removeItem('devburger:userData');
    }

    if (userData?.token) {
      config.headers.Authorization = `Bearer ${userData.token}`;
    }
  }

  return config;
});
