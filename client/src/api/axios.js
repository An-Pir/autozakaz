import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getErrorMessage = (err, fallback = 'Произошла ошибка') => {
  if (!err.response) {
    return 'Сервер не доступен';
  }
  return err.response.data?.message || fallback;
};

export default api;